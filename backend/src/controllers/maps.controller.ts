import type { Request, Response } from 'express';
import * as mapsService from '../services/maps.service';

export async function listMaps(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const maps = await mapsService.listMapsForUser(userId);
  res.json({ maps });
}

export async function createMap(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const { name, description } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  const map = await mapsService.createMap({
    name: name.trim(),
    description: typeof description === 'string' ? description : null,
    ownerId: userId,
  });

  res.status(201).json({ map });
}

export async function getMap(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const map = await mapsService.getMapById(req.params.id);

  if (!map) {
    res.status(404).json({ error: 'Map not found' });
    return;
  }

  const isOwner = map.ownerId === userId;
  const isCollaborator = map.collaborators.some((c) => c.userId === userId);
  if (!isOwner && !isCollaborator) {
    res.status(403).json({ error: 'You do not have access to this map' });
    return;
  }

  res.json({ map });
}

export async function updateMap(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const map = await mapsService.getMapById(req.params.id);

  if (!map) {
    res.status(404).json({ error: 'Map not found' });
    return;
  }
  if (map.ownerId !== userId) {
    res.status(403).json({ error: 'Only the owner can update this map' });
    return;
  }

  const { name, description } = req.body ?? {};
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    res.status(400).json({ error: 'Name must be a non-empty string' });
    return;
  }

  const updated = await mapsService.updateMap(req.params.id, {
    ...(name !== undefined ? { name: name.trim() } : {}),
    ...(description !== undefined ? { description } : {}),
  });

  res.json({ map: updated });
}

export async function deleteMap(req: Request, res: Response): Promise<void> {
  const userId = req.user!.id;
  const map = await mapsService.getMapById(req.params.id);

  if (!map) {
    res.status(404).json({ error: 'Map not found' });
    return;
  }
  if (map.ownerId !== userId) {
    res.status(403).json({ error: 'Only the owner can delete this map' });
    return;
  }

  await mapsService.deleteMap(req.params.id);
  res.status(204).send();
}
