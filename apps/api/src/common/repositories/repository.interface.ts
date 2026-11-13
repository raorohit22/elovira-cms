/**
 * @fileoverview Generic Enterprise Repository Interface (Clean Architecture / Ports & Adapters)
 * @module common/repositories/repository.interface
 * @description
 * Defines the contract for all domain repository adapters across the enterprise platform.
 * Decouples business domain services from underlying database implementations (PostgreSQL, Read Replicas, etc.).
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

/**
 * Standard CRUD contract for all domain entity repositories.
 */
export interface IBaseRepository<T, ID = string> {
  /**
   * Retrieves an entity by unique primary identifier.
   *
   * @param id - Entity unique identifier.
   * @param tenantId - Optional tenant identifier enforcing Row-Level Security.
   */
  findById(id: ID, tenantId?: string): Promise<T | null>;

  /**
   * Persists a new domain entity record.
   *
   * @param entity - Partial entity with creation payload.
   * @param tenantId - Optional tenant identifier enforcing Row-Level Security.
   */
  create(entity: Partial<T>, tenantId?: string): Promise<T>;

  /**
   * Updates an existing entity record by ID.
   *
   * @param id - Entity unique identifier.
   * @param entity - Partial entity updates.
   * @param tenantId - Optional tenant identifier enforcing Row-Level Security.
   */
  update(id: ID, entity: Partial<T>, tenantId?: string): Promise<T>;

  /**
   * Deletes an entity record by ID.
   *
   * @param id - Entity unique identifier.
   * @param tenantId - Optional tenant identifier enforcing Row-Level Security.
   */
  delete(id: ID, tenantId?: string): Promise<boolean>;

  /**
   * Lists entity records matching optional filter criteria.
   *
   * @param filter - Key-value search or filter predicates.
   * @param tenantId - Optional tenant identifier enforcing Row-Level Security.
   */
  findAll(filter?: Record<string, unknown>, tenantId?: string): Promise<T[]>;
}
