import { interventionService } from '../services/interventionService.js';
import { badRequest, conflict, forbidden, notFound } from '../middleware/errors/httpErrors.js';

function ensureParticipant(intervention, user) {
  const isTechnician = user.role === 'technician'
    && String(intervention.technicianId?._id || intervention.technicianId) === user.id;
  const isClient = user.role === 'client'
    && String(intervention.site?.client?._id || intervention.site?.client) === user.id;

  if (!isTechnician && !isClient) throw forbidden('You cannot access this intervention');
}

export async function getInterventions(req, res) {
  const { status, siteId } = req.query;
  let interventions;

  if (req.user.role === 'technician') {
    interventions = await interventionService.findByTechnician(req.user.id);
  } else {
    interventions = await interventionService.findByClient(req.user.id);

    if (siteId) {
      interventions = interventions.filter(
        intervention => String(intervention.site?._id || intervention.site) === siteId
      );
    }
  }

  if (status) {
    interventions = interventions.filter(intervention => intervention.status === status);
  }

  res.json({ success: true, interventions });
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

  const history = [...intervention.history].sort(
    (first, second) => new Date(first.createdAt) - new Date(second.createdAt)
  );

  res.json({ success: true, history });
}

export async function createIntervention(req, res) {
  const { title, description, site } = req.body;

  if (!title || String(title).trim().length < 2) {
    throw badRequest('Title must contain at least 2 characters');
  }
  if (!description || String(description).trim().length < 10) {
    throw badRequest('Description must contain at least 10 characters');
  }
  if (!site) throw badRequest('Site is required');

  const intervention = await interventionService.create({
    title: String(title).trim(),
    description: String(description).trim(),
    site,
    status: 'notAssigned',
    history: [{
      action: 'created',
      actor: req.user.id,
      status: 'notAssigned',
      createdAt: new Date()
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

  if (Object.keys(updates).length === 0) {
    throw badRequest('Provide title or description to update');
  }

  const intervention = await interventionService.update(req.params.id, updates);
  if (!intervention) throw notFound('Intervention not found');

  res.json({ success: true, intervention });
}

export async function assignTechnician(req, res) {
  const intervention = await interventionService.assignTechnician(
    req.params.id,
    req.user.id,
    req.user.id
  );

  if (!intervention) throw conflict('This intervention is no longer available');
  res.json({ success: true, intervention });
}

export async function updateInterventionStatus(req, res) {
  const { status } = req.body;
  if (!['in_progresse', 'done'].includes(status)) throw badRequest('Invalid status');

  const current = await interventionService.findById(req.params.id);
  if (!current) throw notFound('Intervention not found');
  ensureParticipant(current, req.user);

  const allowedTransitions = {
    assigned: 'in_progresse',
    in_progresse: 'done'
  };

  if (req.user.role !== 'technician' || allowedTransitions[current.status] !== status) {
    throw conflict('This status transition is not allowed');
  }

  const intervention = await interventionService.updateStatus(
    req.params.id,
    status,
    req.user.id,
    current.status
  );

  if (!intervention) throw conflict('The intervention was updated by another request');
  res.json({ success: true, intervention });
}

export async function deleteIntervention(req, res) {
  const intervention = await interventionService.delete(req.params.id);
  if (!intervention) throw notFound('Intervention not found');
  res.json({ success: true, message: 'Intervention deleted successfully' });
}
