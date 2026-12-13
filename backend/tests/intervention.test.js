import mongoose from 'mongoose';
import { describe, expect, test } from '@jest/globals';
import Intervention from '../src/models/Intervention.js';

const validIntervention = {
  title: 'Repair water pump',
  description: 'The water pump stopped working and needs inspection.',
  site: new mongoose.Types.ObjectId(),
  location: {
    type: 'Point',
    coordinates: [-7.5898, 33.5731]
  }
};

describe('Intervention GeoJSON location', () => {
  test('accepts a valid GeoJSON Point with longitude and latitude', () => {
    const intervention = new Intervention(validIntervention);

    expect(intervention.validateSync()).toBeUndefined();
    expect(intervention.location.type).toBe('Point');
    expect(intervention.location.coordinates).toEqual([-7.5898, 33.5731]);
  });

  test('rejects a location type other than Point', () => {
    const intervention = new Intervention({
      ...validIntervention,
      location: {
        type: 'Polygon',
        coordinates: [-7.5898, 33.5731]
      }
    });

    expect(intervention.validateSync()?.errors['location.type']).toBeDefined();
  });

  test('rejects coordinates that do not contain exactly two values', () => {
    const intervention = new Intervention({
      ...validIntervention,
      location: {
        type: 'Point',
        coordinates: [-7.5898, 33.5731, 100]
      }
    });

    expect(intervention.validateSync()?.errors['location.coordinates']).toBeDefined();
  });

  test('requires coordinates for a location', () => {
    const intervention = new Intervention({
      ...validIntervention,
      location: { type: 'Point' }
    });

    expect(intervention.validateSync()?.errors['location.coordinates']).toBeDefined();
  });

  test('defines a 2dsphere index on location', () => {
    const hasLocationIndex = Intervention.schema
      .indexes()
      .some(([fields]) => fields.location === '2dsphere');

    expect(hasLocationIndex).toBe(true);
  });
});
