import { Request, Response } from 'express';
import { TipModel } from '../../models/tip';

export class TipController {

  // GET /api/tips  — all tips (admin)
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const data = await TipModel.findAll();
      res.json({ success: true, count: data.length, data });
    } catch (e: any) {
      res.status(500).json({ success: false, message: 'Error fetching tips', error: e.message });
    }
  }

  // GET /api/tips/active  — active tips only (used by extension)
  async getActive(req: Request, res: Response): Promise<void> {
    try {
      const data = await TipModel.findActive();
      res.json({ success: true, count: data.length, data });
    } catch (e: any) {
      res.status(500).json({ success: false, message: 'Error fetching active tips', error: e.message });
    }
  }

  // POST /api/tips
  async create(req: Request, res: Response): Promise<void> {
    try {
      const { message, category, isActive } = req.body;
      if (!message?.trim()) {
        res.status(400).json({ success: false, message: 'Message is required' });
        return;
      }
      const tip = await TipModel.create({ message: message.trim(), category: category || 'General', isActive: isActive ?? true });
      res.status(201).json({ success: true, message: 'Tip created', data: tip });
    } catch (e: any) {
      res.status(500).json({ success: false, message: 'Error creating tip', error: e.message });
    }
  }

  // PUT /api/tips/:id
  async update(req: Request, res: Response): Promise<void> {
    try {
      const { message, category, isActive } = req.body;
      const tip = await TipModel.update(req.params.id, {
        ...(message    !== undefined && { message: message.trim() }),
        ...(category   !== undefined && { category }),
        ...(isActive   !== undefined && { isActive }),
      });
      if (!tip) { res.status(404).json({ success: false, message: 'Tip not found' }); return; }
      res.json({ success: true, message: 'Tip updated', data: tip });
    } catch (e: any) {
      res.status(500).json({ success: false, message: 'Error updating tip', error: e.message });
    }
  }

  // DELETE /api/tips/:id
  async delete(req: Request, res: Response): Promise<void> {
    try {
      await TipModel.delete(req.params.id);
      res.json({ success: true, message: 'Tip deleted' });
    } catch (e: any) {
      res.status(500).json({ success: false, message: 'Error deleting tip', error: e.message });
    }
  }
}