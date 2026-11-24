<?php
declare(strict_types=1);
namespace Museo\Tests;

final class InterleavingStatement extends \PDOStatement
{
    protected function __construct(private \Closure $afterExecute) {}
    public function execute(?array $params=null): bool
    {
        $result=parent::execute($params);($this->afterExecute)($this->queryString);return $result;
    }
}
