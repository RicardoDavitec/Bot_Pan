import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns root status payload', () => {
    const controller = new AppController();

    expect(controller.getRoot()).toEqual({
      ok: true,
      service: 'bot-pan-backend',
      version: '0.1.0',
    });
  });
});
