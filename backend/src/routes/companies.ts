import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// GET /api/companies - List all companies with pagination
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const search = (req.query.search as string)?.trim();

    const where = search ? {
      OR: [
        { name: { contains: search } },
        { industry: { contains: search } },
      ],
    } : {};

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        include: { _count: { select: { contacts: true, deals: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.company.count({ where }),
    ]);

    res.json({
      data: companies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// GET /api/companies/:id - Get single company with contacts
router.get('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const company = await prisma.company.findUnique({
      where: { id },
      include: { contacts: true, deals: true },
    });

    if (!company) {
      res.status(404).json({ error: 'Company not found' });
      return;
    }

    res.json(company);
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

// POST /api/companies - Create new company
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, industry, website, address } = req.body;

    // Validation
    if (!name) {
      res.status(400).json({ error: 'name is required' });
      return;
    }

    if (website && !isValidUrl(website)) {
      res.status(400).json({ error: 'Invalid website URL format' });
      return;
    }

    const company = await prisma.company.create({
      data: {
        name,
        industry: industry || null,
        website: website || null,
        address: address || null,
      },
    });

    res.status(201).json(company);
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
});

// PUT /api/companies/:id - Update company
router.put('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const { name, industry, website, address } = req.body;

    const existing = await prisma.company.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Company not found' });
      return;
    }

    if (website && !isValidUrl(website)) {
      res.status(400).json({ error: 'Invalid website URL format' });
      return;
    }

    const company = await prisma.company.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        industry: industry !== undefined ? industry : existing.industry,
        website: website !== undefined ? website : existing.website,
        address: address !== undefined ? address : existing.address,
      },
    });

    res.json(company);
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// DELETE /api/companies/:id - Delete company
router.delete('/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = req.params.id;
    const existing = await prisma.company.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Company not found' });
      return;
    }

    await prisma.company.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export default router;
