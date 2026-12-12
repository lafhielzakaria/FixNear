import { jest, describe, test, expect, beforeEach } from '@jest/globals';

jest.unstable_mockModule('../../src/services/interventionService.js', () => ({
  interventionService: {
    addNote: jest.fn(),
    editNote: jest.fn(),
    deleteNote: jest.fn()
  }
}));

const { interventionService } = await import('../../src/services/interventionService.js');
const {
  addNote,
  editNote,
  deleteNote
} = await import('../../src/controllers/interventionController.js');

describe('Intervention notes CRUD', () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      params: {
        id: 'intervention-123',
        noteId: 'note-456'
      },
      body: {}
    };

    res = {
      json: jest.fn()
    };
  });

  test('creates a note for an intervention', async () => {
    const intervention = {
      _id: req.params.id,
      notes: [{ _id: req.params.noteId, text: 'Technician checked the equipment' }]
    };

    req.body.note = '  Technician checked the equipment  ';
    interventionService.addNote.mockResolvedValue(intervention);

    await addNote(req, res);

    expect(interventionService.addNote).toHaveBeenCalledWith(
      req.params.id,
      'Technician checked the equipment'
    );
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      intervention
    });
  });

  test('updates an existing note', async () => {
    const intervention = {
      _id: req.params.id,
      notes: [{ _id: req.params.noteId, text: 'Equipment repaired successfully' }]
    };

    req.body.text = '  Equipment repaired successfully  ';
    interventionService.editNote.mockResolvedValue(intervention);

    await editNote(req, res);

    expect(interventionService.editNote).toHaveBeenCalledWith(
      req.params.id,
      req.params.noteId,
      'Equipment repaired successfully'
    );
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      intervention
    });
  });

  test('deletes an existing note', async () => {
    const intervention = {
      _id: req.params.id,
      notes: []
    };

    interventionService.deleteNote.mockResolvedValue(intervention);

    await deleteNote(req, res);

    expect(interventionService.deleteNote).toHaveBeenCalledWith(
      req.params.id,
      req.params.noteId
    );
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      intervention
    });
  });
});
