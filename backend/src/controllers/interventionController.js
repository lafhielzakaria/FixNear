import { interventionService } from '../services/interventionService.js';
import { badRequest, notFound } from '../middleware/errors/httpErrors.js';

export async function getInterventions(req, res) {
  const { status, technicianId, siteId } = req.query;
  
  let interventions;
  
  if (status === 'notAssigned') {
    interventions = await interventionService.findUnassigned();
  } else if (technicianId) {
    interventions = await interventionService.findByTechnician(technicianId);
  } else if (siteId) {
    interventions = await interventionService.findBySite(siteId);
  } else if (req.user.role === 'technician') {
    interventions = await interventionService.findUnassigned();
  } else if (req.user.role === 'client') {
    interventions = await interventionService.findByClient(req.user.id);
  } else {
    interventions = await interventionService.findAll();
  }
  
  res.json({ success: true, interventions });
}

export async function getIntervention(req, res) {
  const intervention = await interventionService.findById(req.params.id);
  if (!intervention) throw notFound('Intervention not found');
  res.json({ success: true, intervention });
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
    status: 'notAssigned'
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
  
  const intervention = await interventionService.assignTechnician(req.params.id, technicianId);
  if (!intervention) throw notFound('Intervention not found');
  
  res.json({ success: true, intervention });
}

export async function takeIntervention(req, res) {
  const technicianId = req.user.id;

  // Check if technician already has a non-done intervention
  const activeInterventions = await interventionService.findByTechnicianActive(technicianId);
  if (activeInterventions.length > 0) {
    throw badRequest('You already have an active intervention. Complete it first.');
  }

  const intervention = await interventionService.assignTechnician(req.params.id, technicianId);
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
  
  const intervention = await interventionService.updateStatus(req.params.id, status);
  if (!intervention) throw notFound('Intervention not found');
  
  res.json({ success: true, intervention });
}

export async function deleteIntervention(req, res) {
  const intervention = await interventionService.delete(req.params.id);
  if (!intervention) throw notFound('Intervention not found');
  
  res.json({ success: true, message: 'Intervention deleted successfully' });
}