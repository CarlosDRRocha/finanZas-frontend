import { describe, expect, it } from 'vitest';
import { InstallPromptService } from './install-prompt.service';

describe('InstallPromptService', () => {
  it('começa sem prompt de instalação', () => {
    const service = new InstallPromptService();
    expect(service.canInstall()).toBe(false);
    expect(service.installed()).toBe(false);
  });

  it('install() sem prompt capturado não lança erro', async () => {
    const service = new InstallPromptService();
    await expect(service.install()).resolves.toBeUndefined();
  });
});
