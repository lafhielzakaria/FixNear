import { interventionService } from '../services/interventionService.js';
import { badRequest, conflict, forbidden, notFound } from '../middleware/errors/httpErrors.js';

export async function getInterventions(req, res) {
  const { status, siteId } = req.query;
  let interventions;

  if (req.user.role === 'technician') {
    if (status === 'notAssigned') {
      const radiusKm = Number(req.query.radiusKm ?? 50);
      if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
        throw badRequest('Radius must be between 0.1 and 50 kilometers');
      }
      interventions = await interventionService.findNearbyUnassigned(req.user.id, radiusKm);
    } else {
      interventions = await interventionService.findByTechnician(req.user.id);
    }
  } else {
    interventions = await interventionService.findByClient(req.user.id);
    if (siteId) {
      interventions = interventions.filter(item => String(item.site?._id || item.site) === siteId);
    }
  }

  if (status && status !== 'notAssigned') {
    interventions = interventions.filter(item => item.status === status);
  }

  res.json({ success: true, interventions });
}

function ensureParticipant(intervention, user) {
  const isTechnician = user.role === 'technician'
    && String(intervention.technicianId?._id || intervention.technicianId) === user.id;
  const isClient = user.role === 'client'
    && String(intervention.site?.client?._id || intervention.site?.client) === user.id;

  if (!isTechnician && !isClient) throw forbidden('You cannot access this intervention');
}

export async function getIntervention(req, res) {
  const intervention = await interventionService.findById(req.params.id);
  if (!intervention) throw notFound('Intervention not found');
  ensureParticipant(intervention, req.user);
  res.json({ success: true, intervention });
}

export async function getInterventionHistory(req, res) {
  const intervention = await interventionService.findById(req.params.id);
  if (!intervention) throw notFound('Intervention not found');
  ensureParticipant(intervention, req.user);
  const history = await interventionService.findHistoryById(req.params.id);
  res.json({ success: true, history: history?.history || [] });
}

export async function createIntervention(req, res) {
  const { title, description, site } = req.body;

  if (!title || String(title).trim().length < 2) throw badRequest('Title must contain at least 2 characters');
  if (!description || String(description).trim().length < 10) throw badRequest('Description must contain at least 10 characters');
  if (!site) throw badRequest('Site is required');

  const intervention = await interventionService.create({
    title: String(title).trim(),
    description: String(description).trim(),
    site,
    clientId: req.user.id,
    status: 'notAssigned',
    history: [{
      action: 'created',
      actor: req.user.id,
      status: 'notAssigned'
    }]
  });

  res.status(201).json({ success: true, intervention });
}

export async function updateIntervention(req, res) {
  const { title, description } = req.body;
  const updates = {};

  if (title !== undefined) {
    const trimmed = String(title).trim();
    if (trimmed.length < 2) throw badRequest('Title must contain at least 2 characters');
    updates.title = trimmed;
  }

  if (description !== undefined) {
    const trimmed = String(description).trim();
    if (trimmed.length < 10) throw badRequest('Description must contain at least 10 characters');
    updates.description = trimmed;
  }

  if (Object.keys(updates).length === 0) throw badRequest('Provide title or description to update');

  const intervention = await interventionService.update(req.params.id, updates);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}

export async function assignTechnician(req, res) {
  const { technicianId } = req.body;

  if (!technicianId) throw badRequest('Technician ID is required');

  const intervention = await interventionService.assignTechnician(req.params.id, technicianId, req.user.id);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}

export async function takeIntervention(req, res) {
  const technicianId = req.user.id;

  const activeInterventions = await interventionService.findByTechnicianActive(technicianId);
  if (activeInterventions.length > 0) {
    throw badRequest('You already have an active intervention. Complete it first.');
  }

  const intervention = await interventionService.assignTechnician(req.params.id, technicianId, req.user.id);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}
export async function addNote(req, res) {
  const { note } = req.body;
  if (!note || String(note).trim().length === 0) throw badRequest('Note is required');

  const intervention = await interventionService.addNote(req.params.id, String(note).trim());
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}
export async function deleteNote(req, res) {
  const intervention = await interventionService.deleteNote(req.params.id, req.params.noteId);
  if (!intervention) throw notFound('Intervention not found');
  res.json({ success: true, intervention });
}

export async function editNote(req, res) {
  const { text } = req.body;
  if (!text || String(text).trim().length === 0) throw badRequest('Note text is required');

  const intervention = await interventionService.editNote(req.params.id, req.params.noteId, String(text).trim());
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}
export async function clearNotes(req, res) {
  const intervention = await interventionService.clearNotes(req.params.id);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}
export async function updateInterventionStatus(req, res) {
  const { status } = req.body;

  if (!['notAssigned', 'assigned', 'in_progresse', 'done'].includes(status)) {
    throw badRequest('Invalid status');
  }

  const intervention = await interventionService.updateStatus(req.params.id, status, req.user.id);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}

export async function deleteIntervention(req, res) {
  const intervention = await interventionService.delete(req.params.id);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, message: 'Intervention deleted successfully' });
}
