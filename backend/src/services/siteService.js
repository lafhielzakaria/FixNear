import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point } from '@turf/helpers';
import { siteRepository } from '../repositories/siteRepository.js';
import { sectorRepository } from '../repositories/sectorRepository.js';
import { badRequest, forbidden, notFound } from '../middleware/errors/httpErrors.js';

function validateLocation(location) {
  if (!location || location.type !== 'Point' || !Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
    throw badRequest('A valid GeoJSON location is required');
  }

  const [longitude, latitude] = location.coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)
    || longitude < -180 || longitude > 180
    || latitude < -90 || latitude > 90) {
    throw badRequest('Coordinates must use [longitude, latitude] with valid ranges');
  }
}

export const siteService = {
  async getClientSites(clientId) {
    return siteRepository.findByClient(clientId);
  },

  async getClientSite(siteId, clientId) {
    const site = await siteRepository.findOwnedByClient(siteId, clientId);
    if (!site) throw notFound('Site not found');
    return site;
  },

  async createSite({ name, address, sectorId, location, clientId }) {
    const trimmedName = String(name || '').trim();
    const trimmedAddress = String(address || '').trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) throw badRequest('Name must contain between 2 and 100 characters');
    if (trimmedAddress.length < 5 || trimmedAddress.length > 255) throw badRequest('Address must contain between 5 and 255 characters');
    if (!sectorId) throw badRequest('Select a sector on the map');

    validateLocation(location);

    const sector = await sectorRepository.findById(sectorId);
    if (!sector || !sector.active) throw badRequest('The selected sector is invalid or inactive');

    const sitePoint = point(location.coordinates);
    const isInsideSector = booleanPointInPolygon(sitePoint, sector.boundary);

    if (!isInsideSector) {
      throw badRequest('Location is outside the selected sector');
    }

    const site = await siteRepository.create({
      name: trimmedName,
      address: trimmedAddress,
      sector: sector._id,
      client: clientId,
      location
    });

    return site.populate('sector');
  },

  async updateSite(siteId, clientId, updates) {
    const site = await siteRepository.findById(siteId);
    if (!site) throw notFound('Site not found');
    if (site.client._id.toString() !== clientId) throw forbidden('You cannot modify this site');

    const allowedUpdates = {};

    if (updates.name !== undefined) {
      const name = String(updates.name).trim();
      if (name.length < 2 || name.length > 100) throw badRequest('Name must contain between 2 and 100 characters');
      allowedUpdates.name = name;
    }

    if (updates.address !== undefined) {
      const address = String(updates.address).trim();
      if (address.length < 5 || address.length > 255) throw badRequest('Address must contain between 5 and 255 characters');
      allowedUpdates.address = address;
    }

    if (updates.sector !== undefined) {
      const sector = await sectorRepository.findById(updates.sector);
      if (!sector || !sector.active) throw badRequest('The selected sector is invalid or inactive');

      if (updates.location !== undefined) {
        validateLocation(updates.location);
        const sitePoint = point(updates.location.coordinates);
        const isInsideSector = booleanPointInPolygon(sitePoint, sector.boundary);
        if (!isInsideSector) {
          throw badRequest('Location is outside the selected sector');
        }
      }

      allowedUpdates.sector = sector._id;
    }

    if (updates.location !== undefined) {
      if (updates.sector === undefined) {
        throw badRequest('Sector must be provided when changing location');
      }
      validateLocation(updates.location);
      allowedUpdates.location = updates.location;
    }

    if (Object.keys(allowedUpdates).length === 0) throw badRequest('Provide a name to update');

    return siteRepository.update(siteId, allowedUpdates);
  },

  async deleteSite(siteId, clientId) {
    const site = await siteRepository.findById(siteId);
    if (!site) throw notFound('Site not found');
    if (site.client._id.toString() !== clientId) throw forbidden('You cannot delete this site');

    await siteRepository.delete(siteId);
    return { success: true, message: 'Site deleted successfully' }
  }
};