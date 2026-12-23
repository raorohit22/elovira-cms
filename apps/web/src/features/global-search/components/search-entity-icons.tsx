/**
 * @fileoverview Static Entity Type Icon Component Registry for Global Search
 * @module features/global-search/components/search-entity-icons
 */

import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  Banknote,
  Bell,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileText,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  KeyRound,
  ListOrdered,
  MapPin,
  Megaphone,
  Package,
  Pill,
  Receipt,
  RotateCcw,
  ScanLine,
  Send,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  Tags,
  Ticket,
  Truck,
  User,
  Users,
  UsersRound,
} from 'lucide-react';
import type { GlobalSearchEntityType } from '../types/global-search.types';

/** Renders the domain icon corresponding to a Global Search entity type. */
export function EntityTypeIcon({
  entityType,
  className,
}: {
  entityType: GlobalSearchEntityType;
  className?: string;
}) {
  switch (entityType) {
    case 'patient':
      return <HeartHandshake className={className} />;
    case 'appointment':
      return <CalendarCheck className={className} />;
    case 'queue_token':
      return <ListOrdered className={className} />;
    case 'encounter':
      return <Activity className={className} />;
    case 'vital':
      return <HeartPulse className={className} />;
    case 'allergy':
      return <AlertTriangle className={className} />;
    case 'diagnosis':
    case 'assessment':
      return <ClipboardList className={className} />;
    case 'referral':
      return <Send className={className} />;
    case 'prescription':
    case 'medicine':
      return <Pill className={className} />;
    case 'lab_order':
    case 'lab_test':
      return <FlaskConical className={className} />;
    case 'radiology_order':
      return <ScanLine className={className} />;
    case 'practitioner':
      return <Stethoscope className={className} />;
    case 'staff':
      return <Users className={className} />;
    case 'team':
      return <UsersRound className={className} />;
    case 'department':
      return <Building2 className={className} />;
    case 'branch':
    case 'medical_camp':
      return <MapPin className={className} />;
    case 'tariff':
      return <Tags className={className} />;
    case 'invoice':
      return <Receipt className={className} />;
    case 'payment':
      return <Banknote className={className} />;
    case 'transaction':
      return <ArrowLeftRight className={className} />;
    case 'refund':
      return <RotateCcw className={className} />;
    case 'insurance_claim':
    case 'audit_log':
      return <ShieldCheck className={className} />;
    case 'permission':
      return <KeyRound className={className} />;
    case 'expense':
      return <CreditCard className={className} />;
    case 'supplier':
      return <Truck className={className} />;
    case 'purchase_order':
      return <ShoppingCart className={className} />;
    case 'service_package':
      return <Package className={className} />;
    case 'user':
      return <User className={className} />;
    case 'role':
      return <Shield className={className} />;
    case 'notification':
      return <Bell className={className} />;
    case 'announcement':
      return <Megaphone className={className} />;
    case 'ticket':
      return <Ticket className={className} />;
    default:
      return <FileText className={className} />;
  }
}
