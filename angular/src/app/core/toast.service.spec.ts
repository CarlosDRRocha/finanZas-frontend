import { describe, expect, it } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  it('pushes, caps at 4 and dismisses', () => {
    const toast = new ToastService();
    toast.success('salvo');
    toast.error('falhou');
    expect(toast.toasts().map((t) => t.kind)).toEqual(['success', 'error']);
    for (let i = 0; i < 5; i++) toast.info(`info ${i}`);
    expect(toast.toasts()).toHaveLength(4);
    const id = toast.toasts()[0].id;
    toast.dismiss(id);
    expect(toast.toasts().some((t) => t.id === id)).toBe(false);
  });
});
