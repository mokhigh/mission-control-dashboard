import { useEffect, useRef } from 'react';
import { getToken } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL;
const SSE_EVENTS = ['task.created', 'task.updated', 'deployment.created', 'deployment.updated'];

/**
 * Subscribes to the real-time SSE stream from the API.
 *
 * @param {Partial<Record<'task.created'|'task.updated'|'deployment.created'|'deployment.updated', (data: any) => void>>} handlers
 *
 * Usage:
 *   useSSE({
 *     'task.created':  (task)       => setTasks(prev => [task, ...prev]),
 *     'task.updated':  (task)       => setTasks(prev => prev.map(t => t._id === task._id ? { ...t, ...task } : t)),
 *     'deployment.updated': (d)     => setDeployments(prev => prev.map(x => x._id === d._id ? d : x)),
 *   });
 */
export function useSSE(handlers) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const token = getToken();
    if (!token || !API) return;

    const es = new EventSource(`${API}/events?token=${encodeURIComponent(token)}`);

    const listeners = SSE_EVENTS.map((type) => {
      const fn = (e) => {
        try {
          handlersRef.current[type]?.(JSON.parse(e.data));
        } catch {}
      };
      es.addEventListener(type, fn);
      return { type, fn };
    });

    return () => {
      listeners.forEach(({ type, fn }) => es.removeEventListener(type, fn));
      es.close();
    };
  }, []);
}
