import { sectorRepository } from '../repositories/sectorRepository.js';

export const sectorService = {
  async getSectors(activeOnly = false) {
    return activeOnly
      ? await sectorRepository.findActive()
      : await sectorRepository.findAll();
  }
};