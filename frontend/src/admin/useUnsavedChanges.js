import { useContext, useEffect, useId } from 'react'
import { UnsavedContext } from './UnsavedContext'
export default function useUnsavedChanges(dirty) {
  const { register, confirmLeave } = useContext(UnsavedContext)
  const id = useId()
  useEffect(() => { register(id, dirty); return () => register(id, false) }, [dirty, id, register])
  return confirmLeave
}
