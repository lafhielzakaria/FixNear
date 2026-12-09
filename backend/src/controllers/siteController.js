import { siteService } from '../services/siteService.js';

export async function getClientSites(req, res) {
  const sites = await siteService.getClientSites(req.user.id);
  res.json({ success: true, sites });
}

export async function getClientSite(req, res) {
  const site = await siteService.getClientSite(req.params.id, req.user.id);
  res.json({ success: true, site });
}

export async function createSite(req, res) {
  const site = await siteService.createSite({
    name: req.body.name,
    address: req.body.address,
    sectorId: req.body.sector,
    location: req.body.location,
    clientId: req.user.id
  });
  res.status(201).json({ success: true, site });
}

export async function updateSite(req, res) {
  const site = await siteService.updateSite(req.params.id, req.user.id, req.body);
  res.json({ success: true, site });
}

export async function deleteSite(req, res) {
  await siteService.deleteSite(req.params.id, req.user.id);
  res.json({ success: true, message: 'Site deleted successfully' });
}
