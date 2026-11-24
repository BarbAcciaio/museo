<?php

declare(strict_types=1);

use Museo\Auth\AuthService;
use Museo\Auth\Session;
use Museo\Config;
use Museo\Content\ContentService;
use Museo\Content\EditorialContent;
use Museo\Database\Connection;
use Museo\Http\Request;
use Museo\Http\Response;
use Museo\Forms\SubmissionService;
use Museo\Media\MediaService;
use Museo\Repository\ContentRepository;
use Museo\Security\Csrf;
use Museo\Security\AdminAccess;
use Museo\Security\AuthorizationException;
use Museo\Security\RateLimiter;
use Museo\Security\SubmissionRateLimitException;
use Museo\Validation\ContentValidationException;

$composerAutoload = dirname(__DIR__) . '/vendor/autoload.php';
require is_file($composerAutoload) ? $composerAutoload : dirname(__DIR__) . '/autoload.php';

function apiError(int $status, string $code, string $message): never
{
    Response::json($status, ['data' => null, 'error' => ['code' => $code, 'message' => $message]])->send();
}

try {
    $request = Request::fromGlobals();
} catch (JsonException) {
    apiError(400, 'invalid_json', 'La richiesta non è valida.');
}

if ($request->method() === 'GET' && $request->path() === '/api/v1/health') {
    try {
        Connection::fromConfig(Config::fromEnvironment()->database())->query('SELECT 1');
        Response::json(200, ['data' => ['status' => 'ok'], 'error' => null])->send();
    } catch (Throwable) {
        error_log('Health check database connection failed.');
        apiError(503, 'service_unavailable', 'Servizio temporaneamente non disponibile.');
    }
}

if (in_array($request->path(), ['/api/v1/contact', '/api/v1/visit-requests'], true) && $request->method() === 'POST') {
    try {
        $config = Config::fromEnvironment();
        $database = Connection::fromConfig($config->database());
        $limiter = new RateLimiter($database, 5, 3600);
        $service = new SubmissionService($config->mail()['from'], $config->mail()['to'], null, static fn (string $clientKey): bool => $limiter->consume('form|' . $clientKey));
        $service->submit($request->path() === '/api/v1/contact' ? 'contact' : 'visit', $request->json() ?? [], (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown-client'));
        Response::json(200, ['data' => ['accepted' => true], 'error' => null])->send();
    } catch (SubmissionRateLimitException) {
        apiError(429, 'rate_limited', 'Troppe richieste. Riprova più tardi.');
    } catch (InvalidArgumentException $exception) {
        apiError(422, 'invalid_input', $exception->getMessage());
    } catch (Throwable $exception) {
        error_log('Form submission failed: ' . get_class($exception));
        apiError(503, 'delivery_unavailable', 'Invio temporaneamente non disponibile. Usa i recapiti diretti del museo.');
    }
}

try {
    $database = Connection::fromConfig(Config::fromEnvironment()->database());
    $session = new Session();
    $session->start();
    $auth = new AuthService($database, $session, new RateLimiter($database));
    $path = $request->path();

    if ($path === '/api/v1/auth/login' && $request->method() === 'POST') {
        $body = $request->json() ?? [];
        $email = is_string($body['email'] ?? null) ? trim($body['email']) : '';
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (strlen($email) > 254 || strlen($password) > 72 || !filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
            apiError(422, 'invalid_input', 'Inserisci email e password valide.');
        }
        $clientKey = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown-client');
        $result = $auth->login($email, $password, $clientKey);
        if (!$result['authenticated']) {
            $limited = $result['error'] === 'rate_limited';
            apiError($limited ? 429 : 401, $result['error'], $limited ? 'Troppi tentativi. Riprova più tardi.' : 'Email o password non corrette.');
        }
        Response::json(200, ['data' => ['authenticated' => true, 'role' => $result['role']], 'error' => null])->send();
    }

    if ($path === '/api/v1/auth/session' && $request->method() === 'GET') {
        Response::json(200, ['data' => $auth->session(), 'error' => null])->send();
    }

    if (str_starts_with($path, '/api/v1/admin/')) {
        $current = $auth->session();
        try {
            AdminAccess::assert($current);
        } catch (AuthorizationException $exception) {
            apiError($exception->status(), $exception->errorCode(), $exception->status() === 401 ? 'Sessione non autenticata.' : 'Operazione non autorizzata.');
        }
        if (!in_array($request->method(), ['GET', 'HEAD'], true)) {
            try {
                Csrf::assert($request, $session);
            } catch (RuntimeException) {
                apiError(403, 'csrf_failed', 'Richiesta non autorizzata.');
            }
        }
    }

    if ($path === '/api/v1/auth/logout' && $request->method() === 'POST') {
        $current = $auth->session();
        if (!$current['authenticated']) {
            apiError(401, 'unauthenticated', 'Sessione non autenticata.');
        }
        try {
            Csrf::assert($request, $session);
        } catch (RuntimeException) {
            apiError(403, 'csrf_failed', 'Richiesta non autorizzata.');
        }
        $auth->logout();
        Response::json(200, ['data' => ['authenticated' => false], 'error' => null])->send();
    }

    if ($path==='/api/v1/admin/page-catalog' && $request->method()==='GET') Response::json(200,['data'=>\Museo\Content\PageCatalog::entries(),'error'=>null])->send();
    if (preg_match('#^/api/v1/page-sections/([a-z0-9-]+)$#',$path,$m) && $request->method()==='GET') {
        try {$item=(new \Museo\Content\PageCatalog($database))->publicSection($m[1],(string)($request->query()['locale']??'it'));}
        catch(\OutOfBoundsException){$item=null;}
        if($item===null)apiError(404,'not_found','Contenuto non trovato.');
        Response::json(200,['data'=>$item,'error'=>null])->send();
    }
    $assignments = new \Museo\Media\MediaAssignments($database);
    $settings = new \Museo\Content\SiteSettings($database);
    $locale = is_string($request->query()['locale'] ?? null) ? $request->query()['locale'] : 'it';
    try {
        if (preg_match('#^/api/v1/(admin/)?media-collections/([a-z-]+)$#', $path, $m)) {
            $admin=($m[1]??'')==='admin/';
            if ($request->method()==='GET') $result=$assignments->collection($m[2],$locale,$admin);
            elseif ($admin && $request->method()==='PUT') { if(!$request->jsonFieldIsList('mediaIds'))throw new ContentValidationException(['mediaIds'=>'La selezione deve essere una lista JSON.']); $result=$assignments->saveCollection($m[2],$request->json()??[]); }
            else apiError(405,'method_not_allowed','Metodo non consentito.');
            Response::json(200,['data'=>$result,'error'=>null])->send();
        }
        if (preg_match('#^/api/v1/(admin/)?events/([1-9][0-9]*)/gallery$#', $path, $m)) {
            $admin=($m[1]??'')==='admin/';
            if ($request->method()==='GET') $result=$assignments->eventGallery((int)$m[2],$locale,$admin);
            elseif ($admin && $request->method()==='PUT') { if(!$request->jsonFieldIsList('mediaIds'))throw new ContentValidationException(['mediaIds'=>'La selezione deve essere una lista JSON.']); $result=$assignments->saveEventGallery((int)$m[2],$request->json()??[]); }
            else apiError(405,'method_not_allowed','Metodo non consentito.');
            if ($result===null) apiError(404,'not_found','Evento non trovato.');
            Response::json(200,['data'=>$result,'error'=>null])->send();
        }
        if (in_array($path,['/api/v1/site-settings','/api/v1/admin/site-settings'],true)) {
            $admin=$path==='/api/v1/admin/site-settings';
            if ($request->method()==='GET') $result=$admin?$settings->adminContact():$settings->publicContact($locale);
            elseif ($admin && $request->method()==='PUT') $result=$settings->saveContact($request->json()??[]);
            else apiError(405,'method_not_allowed','Metodo non consentito.');
            Response::json(200,['data'=>$result,'error'=>null])->send();
        }
    } catch (\OutOfBoundsException) { apiError(404,'not_found','Raccolta non trovata.'); }
    catch (ContentValidationException $exception) { Response::json(422,['data'=>null,'error'=>['code'=>'validation_failed','message'=>'Controlla i campi inseriti.','fields'=>$exception->errors()]])->send(); }

    $content = new ContentService(new ContentRepository($database));
    $media = new MediaService($database, dirname(__DIR__) . '/storage/media');
    if ($path === '/api/v1/media' && $request->method() === 'GET') {
        Response::json(200, ['data' => $media->publicItems((string) ($request->query()['locale'] ?? 'it')), 'error' => null])->send();
    }
    if (preg_match('#^/api/v1/media/([1-9][0-9]*)$#', $path, $matches) === 1 && $request->method() === 'GET') {
        $file = $media->publicFile((int) $matches[1]);
        if ($file === null) apiError(404, 'not_found', 'Immagine non trovata.');
        header('Content-Type: ' . $file['mime']);
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: no-store');
        readfile($file['path']); exit;
    }
    if ($path === '/api/v1/admin/media' && $request->method() === 'GET') Response::json(200, ['data' => $media->all(), 'error' => null])->send();
    if ($path === '/api/v1/admin/media' && $request->method() === 'POST') {
        $upload = $_FILES['file'] ?? null;
        if (!is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'] ?? '')) apiError(422, 'invalid_file', 'Caricamento non valido.');
        try { $item = $media->store($upload['tmp_name'], (string) $upload['name'], $_POST); }
        catch (InvalidArgumentException $e) { apiError(422, 'invalid_file', $e->getMessage()); }
        Response::json(201, ['data' => $item, 'error' => null])->send();
    }
    if (preg_match('#^/api/v1/admin/media/([1-9][0-9]*)/file$#', $path, $matches) === 1 && $request->method() === 'GET') {
        $file = $media->adminFile((int) $matches[1]);
        if ($file === null) apiError(404, 'not_found', 'Immagine non trovata.');
        header('Content-Type: ' . $file['mime']); header('X-Content-Type-Options: nosniff'); header('Cache-Control: no-store');
        readfile($file['path']); exit;
    }
    if (preg_match('#^/api/v1/admin/media/([1-9][0-9]*)$#', $path, $matches) === 1) {
        $id = (int) $matches[1];
        if ($request->method() === 'PATCH') {
            $body = $request->json() ?? [];
            if (!isset($body['approved']) || !is_bool($body['approved'])) apiError(422, 'invalid_input', 'Stato non valido.');
            try { $updated = $media->setApproved($id, $body['approved']); }
            catch (InvalidArgumentException $e) { apiError(422, 'invalid_input', $e->getMessage()); }
            if (!$updated) apiError(404, 'not_found', 'Immagine non trovata.');
            Response::json(200, ['data' => $media->find($id), 'error' => null])->send();
        }
        if ($request->method() === 'DELETE') {
            try { $deleted = $media->delete($id); }
            catch (RuntimeException) { apiError(409, 'media_in_use', 'Immagine utilizzata da un contenuto.'); }
            if (!$deleted) apiError(404, 'not_found', 'Immagine non trovata.');
            Response::json(200, ['data' => ['id' => $id], 'error' => null])->send();
        }
    }
    $editorial = new EditorialContent($database);
    if (preg_match('#^/api/v1/(pages|faqs|settings|collections|rooms|education|legal|videos)(?:/([a-z0-9-]+))?$#', $path, $matches) === 1 && $request->method() === 'GET') {
        $type = $matches[1];
        $locale = (string) ($request->query()['locale'] ?? 'it');
        if (isset($matches[2])) {
            $item = $editorial->publicItem($type, $matches[2], $locale);
            if ($item === null) apiError(404, 'not_found', 'Contenuto non trovato.');
            Response::json(200, ['data' => $item, 'error' => null])->send();
        }
        $items = [];
        foreach ($editorial->all($type) as $entry) {
            $item = $editorial->publicItem($type, $entry['slug'], $locale);
            if ($item !== null) $items[] = $item;
        }
        Response::json(200, ['data' => $items, 'error' => null])->send();
    }

    if (preg_match('#^/api/v1/admin/(pages|faqs|settings|collections|rooms|education|legal|videos)(?:/([1-9][0-9]*))?$#', $path, $matches) === 1) {
        $type = $matches[1];
        $id = isset($matches[2]) ? (int) $matches[2] : null;
        try {
            if ($id === null && $request->method() === 'GET') Response::json(200, ['data' => $editorial->all($type), 'error' => null])->send();
            if ($id === null && $request->method() === 'POST') Response::json(201, ['data' => $editorial->create($type, $request->json() ?? []), 'error' => null])->send();
            if ($id !== null && $request->method() === 'GET') $result = $editorial->find($type, $id);
            elseif ($id !== null && $request->method() === 'PATCH') $result = $editorial->update($type, $id, $request->json() ?? []);
            elseif ($id !== null && $request->method() === 'DELETE') $result = $editorial->archive($type, $id) ? ['id' => $id, 'status' => 'archived'] : null;
            else $result = null;
            if ($result === null) apiError(404, 'not_found', 'Contenuto non trovato.');
            Response::json(200, ['data' => $result, 'error' => null])->send();
        } catch (ContentValidationException $exception) {
            Response::json(422, ['data' => null, 'error' => ['code' => 'validation_failed', 'message' => 'Controlla i campi inseriti.', 'fields' => $exception->errors()]])->send();
        }
    }
    if (preg_match('#^/api/v1/events/([a-z0-9]+(?:-[a-z0-9]+)*)$#', $path, $m) && $request->method() === 'GET') {
        $item=(new \Museo\Repository\ContentRepository($database))->publicEvent($m[1],$locale);
        if($item===null) apiError(404,'not_found','Evento non trovato.');
        Response::json(200,['data'=>$item,'error'=>null])->send();
    }
    if ($path === '/api/v1/events' && $request->method() === 'GET') {
        $locale = (string) ($request->query()['locale'] ?? 'it');
        $category = isset($request->query()['category']) ? (string) $request->query()['category'] : null;
        Response::json(200, ['data' => $content->publicEvents($locale, $category), 'error' => null])->send();
    }

    if ($path === '/api/v1/admin/events' && $request->method() === 'GET') {
        $filters = $request->query();
        Response::json(200, ['data' => $content->adminEvents([
            'status' => isset($filters['status']) ? (string) $filters['status'] : null,
            'category' => isset($filters['category']) ? (string) $filters['category'] : null,
            'year' => isset($filters['year']) ? (string) $filters['year'] : null,
        ]), 'error' => null])->send();
    }

    if ($path === '/api/v1/admin/events' && $request->method() === 'POST') {
        try {
            $event = $content->createEvent($request->json() ?? []);
        } catch (ContentValidationException $exception) {
            Response::json(422, ['data' => null, 'error' => ['code' => 'validation_failed', 'message' => 'Controlla i campi inseriti.', 'fields' => $exception->errors()]])->send();
        }
        Response::json(201, ['data' => $event, 'error' => null])->send();
    }

    if (preg_match('#^/api/v1/admin/events/([1-9][0-9]*)$#', $path, $matches) === 1) {
        $id = (int) $matches[1];
        if ($request->method() === 'GET') {
            $event = $content->adminEvent($id);
            if ($event === null) apiError(404, 'not_found', 'Evento non trovato.');
            Response::json(200, ['data' => $event, 'error' => null])->send();
        }
        if ($request->method() === 'PATCH') {
            try {
                $event = $content->updateEvent($id, $request->json() ?? []);
            } catch (ContentValidationException $exception) {
                Response::json(422, ['data' => null, 'error' => ['code' => 'validation_failed', 'message' => 'Controlla i campi inseriti.', 'fields' => $exception->errors()]])->send();
            }
            if ($event === null) apiError(404, 'not_found', 'Evento non trovato.');
            Response::json(200, ['data' => $event, 'error' => null])->send();
        }
        if ($request->method() === 'DELETE') {
            if (!$content->archiveEvent($id)) apiError(404, 'not_found', 'Evento non trovato.');
            Response::json(200, ['data' => ['id' => $id, 'status' => 'archived'], 'error' => null])->send();
        }
    }

    apiError(404, 'not_found', 'Risorsa non trovata.');
} catch (Throwable $exception) {
    error_log('API request failed: ' . get_class($exception));
    apiError(500, 'internal_error', 'Si è verificato un errore temporaneo.');
}
