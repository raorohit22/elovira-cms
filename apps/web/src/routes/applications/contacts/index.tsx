/**
 * Hospital Staff & Contacts Route Orchestrator
 *
 * Route endpoint (`/applications/contacts/`):
 * - Manages staff directory collection in memory.
 * - Renders headless `ContactTableView` data grid with search, column filters, and sorting.
 * - Bridges `AddContactModal` lifecycle for onboarding new hospital personnel.
 *
 * @module routes/applications/contacts/index
 */

import { createFileRoute } from "@tanstack/react-router";
import React, { useState } from "react";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { ContactTableView } from "@/features/contacts/components/ContactTableView";
import { AddContactModal } from "@/features/contacts/components/AddContactModal";
import { type Contact, INITIAL_CONTACTS } from "@/config/constants";

export const Route = createFileRoute("/applications/contacts/")({
  component: ContactsPage,
});

/**
 * ContactsPage Component
 *
 * Thin route orchestrator for Contacts feature matching enterprise standards.
 */
function ContactsPage() {
  const [data, setData] = useState<Contact[]>(INITIAL_CONTACTS);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [role, setRole] = useState("Admin");

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    const newContact: Contact = {
      id: String(data.length + 1),
      name: `${firstName} ${lastName}`,
      email: contactEmail,
      phone: contactPhone,
      role,
      avatar: "/src/assets/img/profiles/avatar-01.jpg",
      status: "Active",
    };
    setData([newContact, ...data]);
    setIsAddModalOpen(false);
    setFirstName("");
    setLastName("");
    setContactEmail("");
    setContactPhone("");
    setRole("Admin");
  };

  const handleEditContact = (contact: Contact) => {
    console.log("Edit Contact:", contact.name);
  };

  const handleDeleteContact = (contact: Contact) => {
    setData((prev) => prev.filter((c) => c.id !== contact.id));
  };

  return (
    <div className="w-full">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Applications", path: "#" },
          { title: "Contacts" },
        ]}
        actions={
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </Button>
        }
      />

      <ContactTableView
        contacts={data}
        onEdit={handleEditContact}
        onDelete={handleDeleteContact}
      />

      <AddContactModal
        isOpen={isAddModalOpen}
        onClose={setIsAddModalOpen}
        onSubmit={handleAddContact}
        firstName={firstName}
        setFirstName={setFirstName}
        lastName={lastName}
        setLastName={setLastName}
        contactEmail={contactEmail}
        setContactEmail={setContactEmail}
        contactPhone={contactPhone}
        setContactPhone={setContactPhone}
        role={role}
        setRole={setRole}
      />
    </div>
  );
}

export default ContactsPage;
