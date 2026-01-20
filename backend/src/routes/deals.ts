import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

const VALID_STAGES = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];

// GET /api/deals - List all deals with pagination and filtering
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const stage = req.query.stage as string;
    const search = (req.query.search as string)?.trim();

    const where: Record<string, unknown> = {};
    if (stage && VALID_STAGES.includes(stage)) {
      where.stage = stage;
    }
    if (search) {
      where.title = { contains: search };
    }

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        skip,
        take: limit,
        include: { contact: true, company: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.deal.count({ where }),
    ]);

    res.json({
      data: deals,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching deals:', error);
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
});

// GET /api/deals/stages - Get deal stage options
router.get('/stages', (req: Request, res: Response) => {
  res.json({ stages: VALID_STAGES });
});

// GET /api/deals/:id - Get single deal
router.get('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: { contact: true, company: true },
    });

    if (!deal) {
      res.status(404).json({ error: 'Deal not found' });
      return;
    }

    res.json(deal);
  } catch (error) {
    console.error('Error fetching deal:', error);
    res.status(500).json({ error: 'Failed to fetch deal' });
  }
});

// POST /api/deals - Create new deal
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, value, stage, contactId, companyId } = req.body;

    // Validation
    if (!title) {
      res.status(400).json({ error: 'title is required' });
      return;
    }

    if (stage && !VALID_STAGES.includes(stage)) {
      res.status(400).json({ error: `Invalid stage. Must be one of: ${VALID_STAGES.join(', ')}` });
      return;
    }

    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      res.status(400).json({ error: 'value must be a non-negative number' });
      return;
    }

    // Verify contact exists if provided
    if (contactId) {
      const contact = await prisma.contact.findUnique({ where: { id: contactId } });
      if (!contact) {
        res.status(400).json({ error: 'Contact not found' });
        return;
      }
    }

    // Verify company exists if provided
    if (companyId) {
      const company = await prisma.company.findUnique({ where: { id: companyId } });
      if (!company) {
        res.status(400).json({ error: 'Company not found' });
        return;
      }
    }

    const deal = await prisma.deal.create({
      data: {
        title,
        value: value ?? 0,
        stage: stage ?? 'LEAD',
        contactId: contactId || null,
        companyId: companyId || null,
      },
      include: { contact: true, company: true },
    });

    res.status(201).json(deal);
  } catch (error) {
    console.error('Error creating deal:', error);
    res.status(500).json({ error: 'Failed to create deal' });
  }
});

// PUT /api/deals/:id - Update deal
router.put('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const { title, value, stage, contactId, companyId } = req.body;

    const existing = await prisma.deal.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Deal not found' });
      return;
    }

    if (stage && !VALID_STAGES.includes(stage)) {
      res.status(400).json({ error: `Invalid stage. Must be one of: ${VALID_STAGES.join(', ')}` });
      return;
    }

    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      res.status(400).json({ error: 'value must be a non-negative number' });
      return;
    }

    // Verify contact exists if provided
    if (contactId) {
      const contact = await prisma.contact.findUnique({ where: { id: contactId } });
      if (!contact) {
        res.status(400).json({ error: 'Contact not found' });
        return;
      }
    }

    // Verify company exists if provided
    if (companyId) {
      const company = await prisma.company.findUnique({ where: { id: companyId } });
      if (!company) {
        res.status(400).json({ error: 'Company not found' });
        return;
      }
    }

    const deal = await prisma.deal.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        value: value !== undefined ? value : existing.value,
        stage: stage ?? existing.stage,
        contactId: contactId !== undefined ? contactId : existing.contactId,
        companyId: companyId !== undefined ? companyId : existing.companyId,
      },
      include: { contact: true, company: true },
    });

    res.json(deal);
  } catch (error) {
    console.error('Error updating deal:', error);
    res.status(500).json({ error: 'Failed to update deal' });
  }
});

// DELETE /api/deals/:id - Delete deal
router.delete('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const existing = await prisma.deal.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Deal not found' });
      return;
    }

    await prisma.deal.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting deal:', error);
    res.status(500).json({ error: 'Failed to delete deal' });
  }
});

export default router;
