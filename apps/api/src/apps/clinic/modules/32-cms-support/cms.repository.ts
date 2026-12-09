/**
 * @fileoverview CMS Content PostgreSQL Repository (Blogs, Categories, Comments, FAQs, Pages, Testimonials, Gallery, Pricing)
 * @module apps/clinic/modules/32-cms-support/cms.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

@Injectable()
export class CmsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listBlogs(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, slug, category, excerpt, content, feature_image AS "featureImage", tags,
              author_name AS "authorName", author_role AS "authorRole", author_avatar AS "authorAvatar",
              status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn", created_at AS "createdAt"
       FROM cms_blogs WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      slug: String(r.slug),
      category: String(r.category),
      excerpt: String(r.excerpt),
      content: String(r.content),
      featureImage: String(r.featureImage || ''),
      tags: Array.isArray(r.tags) ? r.tags : [],
      createdOn: String(r.createdOn),
      status: String(r.status || 'Published'),
      author: {
        name: String(r.authorName || 'Medical Editorial Team'),
        avatar: String(r.authorAvatar || ''),
        role: String(r.authorRole || 'Clinician'),
      },
    }));
  }

  async getBlog(tenantId: string, idOrSlug: string) {
    const all = await this.listBlogs(tenantId);
    const found = all.find((b) => b.id === idOrSlug || b.slug === idOrSlug);
    if (!found) throw new NotFoundException(`Blog '${idOrSlug}' not found`);
    return found;
  }

  async createBlog(tenantId: string, dto: Record<string, unknown>) {
    const id = `blog_${crypto.randomBytes(6).toString('hex')}`;
    const title = String(dto.title || 'Untitled Article').trim();
    const slug = String(dto.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    const author = (dto.author as Record<string, string>) || {};
    await this.dbService.query(
      `INSERT INTO cms_blogs (id, tenant_id, title, slug, category, excerpt, content, feature_image, tags, author_name, author_role, author_avatar, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        id, tenantId, title, slug, String(dto.category || 'General'), String(dto.excerpt || title),
        String(dto.content || ''), String(dto.featureImage || ''), Array.isArray(dto.tags) ? dto.tags : [],
        author.name || String(dto.authorName || 'Clinic Staff'), author.role || String(dto.authorRole || 'Physician'),
        author.avatar || '', String(dto.status || 'Published'),
      ],
      tenantId,
    );
    return this.getBlog(tenantId, id);
  }

  async updateBlog(tenantId: string, id: string, dto: Record<string, unknown>) {
    await this.dbService.query(
      `UPDATE cms_blogs SET title = COALESCE($1, title), category = COALESCE($2, category),
       excerpt = COALESCE($3, excerpt), content = COALESCE($4, content), feature_image = COALESCE($5, feature_image),
       tags = COALESCE($6, tags), status = COALESCE($7, status), updated_at = NOW()
       WHERE tenant_id = $8 AND id = $9`,
      [dto.title ?? null, dto.category ?? null, dto.excerpt ?? null, dto.content ?? null, dto.featureImage ?? null, Array.isArray(dto.tags) ? dto.tags : null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    return this.getBlog(tenantId, id);
  }

  async deleteBlog(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_blogs WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listBlogCategories(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, slug, description, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdAt"
       FROM cms_blog_categories WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createBlogCategory(tenantId: string, dto: { name: string; description?: string; status?: string }) {
    const id = `bcat_${crypto.randomBytes(6).toString('hex')}`;
    const slug = dto.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cms_blog_categories (id, tenant_id, name, slug, description, status)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, name, slug, description, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdAt"`,
      [id, tenantId, dto.name.trim(), slug, dto.description || '', dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateBlogCategory(tenantId: string, id: string, dto: { name?: string; description?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cms_blog_categories SET name = COALESCE($1, name), description = COALESCE($2, description),
       status = COALESCE($3, status), updated_at = NOW() WHERE tenant_id = $4 AND id = $5
       RETURNING id, name, slug, description, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdAt"`,
      [dto.name ?? null, dto.description ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Category '${id}' not found`);
    return res.rows[0];
  }

  async deleteBlogCategory(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_blog_categories WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listBlogComments(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT c.id, c.blog_id AS "blogId", COALESCE(b.title, '') AS "blogTitle",
              c.author_name AS "customerName", c.author_email AS email, c.author_avatar AS "customerAvatar",
              c.comment, c.status, TO_CHAR(c.created_at, 'DD Mon YYYY') AS "createdOn"
       FROM cms_blog_comments c LEFT JOIN cms_blogs b ON b.id = c.blog_id
       WHERE c.tenant_id = $1 ORDER BY c.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async updateBlogCommentStatus(tenantId: string, id: string, status: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cms_blog_comments SET status = $1 WHERE tenant_id = $2 AND id = $3 RETURNING *`,
      [status, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Comment '${id}' not found`);
    return res.rows[0];
  }

  async deleteBlogComment(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_blog_comments WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listFaqs(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, question, answer, category, sort_order AS "sortOrder", status FROM cms_faqs WHERE tenant_id = $1 ORDER BY sort_order ASC, created_at ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createFaq(tenantId: string, dto: { question: string; answer: string; category?: string; status?: string }) {
    const id = `faq_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cms_faqs (id, tenant_id, question, answer, category, status) VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, question, answer, category, status`,
      [id, tenantId, dto.question.trim(), dto.answer.trim(), dto.category || 'General', dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateFaq(tenantId: string, id: string, dto: { question?: string; answer?: string; category?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cms_faqs SET question = COALESCE($1, question), answer = COALESCE($2, answer),
       category = COALESCE($3, category), status = COALESCE($4, status), updated_at = NOW()
       WHERE tenant_id = $5 AND id = $6 RETURNING id, question, answer, category, status`,
      [dto.question ?? null, dto.answer ?? null, dto.category ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`FAQ '${id}' not found`);
    return res.rows[0];
  }

  async deleteFaq(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_faqs WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listPages(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, slug, meta_description AS "metaDescription", meta_keywords AS "metaKeywords",
              location, language, content, status, TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"
       FROM cms_pages WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createPage(tenantId: string, dto: Record<string, unknown>) {
    const id = `page_${crypto.randomBytes(6).toString('hex')}`;
    const title = String(dto.title || 'Page').trim();
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cms_pages (id, tenant_id, title, slug, meta_description, meta_keywords, location, language, content, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id, title, slug, meta_description AS "metaDescription", meta_keywords AS "metaKeywords",
                 location, language, content, status, TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"`,
      [id, tenantId, title, String(dto.slug || title.toLowerCase()), dto.metaDescription || '', dto.metaKeywords || '', dto.location || 'Top Menu', dto.language || 'English', String(dto.content || ''), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updatePage(tenantId: string, id: string, dto: Record<string, unknown>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cms_pages SET title = COALESCE($1, title), slug = COALESCE($2, slug),
       meta_description = COALESCE($3, meta_description), meta_keywords = COALESCE($4, meta_keywords),
       location = COALESCE($5, location), language = COALESCE($6, language), content = COALESCE($7, content),
       status = COALESCE($8, status), updated_at = NOW() WHERE tenant_id = $9 AND id = $10
       RETURNING id, title, slug, meta_description AS "metaDescription", meta_keywords AS "metaKeywords",
                 location, language, content, status, TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"`,
      [dto.title ?? null, dto.slug ?? null, dto.metaDescription ?? null, dto.metaKeywords ?? null, dto.location ?? null, dto.language ?? null, dto.content ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Page '${id}' not found`);
    return res.rows[0];
  }

  async deletePage(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_pages WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listTestimonials(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, customer_name AS "customerName", customer_avatar AS "customerAvatar",
              country_code AS "countryCode", country_name AS "countryName", email, comment, rating,
              status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM cms_testimonials WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createTestimonial(tenantId: string, dto: Record<string, unknown>) {
    const id = `test_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cms_testimonials (id, tenant_id, customer_name, customer_avatar, country_code, country_name, email, comment, rating, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id, customer_name AS "customerName", customer_avatar AS "customerAvatar",
                 country_code AS "countryCode", country_name AS "countryName", email, comment, rating,
                 status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [id, tenantId, dto.customerName, dto.customerAvatar || '', dto.countryCode || 'US', dto.countryName || 'USA', dto.email || '', dto.comment, Number(dto.rating || 5), dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateTestimonial(tenantId: string, id: string, dto: Record<string, unknown>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cms_testimonials
       SET customer_name = COALESCE($1, customer_name),
           customer_avatar = COALESCE($2, customer_avatar),
           country_code = COALESCE($3, country_code),
           country_name = COALESCE($4, country_name),
           email = COALESCE($5, email),
           comment = COALESCE($6, comment),
           updated_at = NOW()
       WHERE tenant_id = $7 AND id = $8
       RETURNING id, customer_name AS "customerName", customer_avatar AS "customerAvatar",
                 country_code AS "countryCode", country_name AS "countryName", email, comment, rating,
                 status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [dto.customerName ?? null, dto.customerAvatar ?? null, dto.countryCode ?? null, dto.countryName ?? null, dto.email ?? null, dto.comment ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Testimonial '${id}' not found`);
    return res.rows[0];
  }

  async deleteTestimonial(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_testimonials WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listGallery(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, category, image_url AS src FROM cms_gallery_items WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createGalleryItem(tenantId: string, dto: { title: string; category: string; src: string }) {
    const id = `gal_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cms_gallery_items (id, tenant_id, title, category, image_url) VALUES ($1,$2,$3,$4,$5)
       RETURNING id, title, category, image_url AS src`,
      [id, tenantId, dto.title.trim(), dto.category.trim(), dto.src.trim()],
      tenantId,
    );
    return res.rows[0];
  }

  async deleteGalleryItem(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cms_gallery_items WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listPricingPlans(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, tagline, monthly_price::float AS "monthlyPrice", yearly_price::float AS "yearlyPrice",
              original_monthly_price::float AS "originalMonthlyPrice", discount_badge AS "discountBadge",
              is_popular AS "isPopular", button_variant AS "buttonVariant", button_text AS "buttonText",
              features_json AS features
       FROM cms_pricing_plans WHERE tenant_id = $1 AND is_active = true ORDER BY sort_order ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }
}
