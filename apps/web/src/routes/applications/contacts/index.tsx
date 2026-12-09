/**
 * Clinic Staff & Contacts Route Orchestrator wired cleanly to `/clinic/workspace/contacts`.
 * @module routes/applications/contacts/index
 */

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { ContactTableView } from "@/features/contacts/components/ContactTableView";
import { AddContactModal } from "@/features/contacts/components/AddContactModal";
import type { Contact } from "@/features/contacts/types/contact";
import {
  useDirectoryContactMutations,
  useDirectoryContacts,
} from "@/lib/hooks/use-workspace";

function ContactsPage() {
  const { data: contacts = [] } = useDirectoryContacts();
  const { createContact, updateContact, deleteContact } = useDirectoryContactMutations();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [role, setRole] = useState("Admin");

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createContact.mutateAsync({
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email: contactEmail.trim(),
        phone: contactPhone.trim(),
        role,
        avatar: "",
        status: "Active",
      });
      toast.success("Contact added");
      setIsAddModalOpen(false);
      setFirstName("");
      setLastName("");
      setContactEmail("");
      setContactPhone("");
      setRole("Admin");
    } catch {
      toast.error("Failed to create contact");
    }
  };

  const handleEditContact = async (contact: Contact) => {
    const nextStatus = contact.status === "Active" ? "Inactive" : "Active";
    try {
      await updateContact.mutateAsync({ id: contact.id, status: nextStatus });
      toast.success(`${contact.name} marked as ${nextStatus}`);
    } catch {
      toast.error("Failed to update contact");
    }
  };

  const handleDeleteContact = async (contact: Contact) => {
    try {
      await deleteContact.mutateAsync(contact.id);
      toast.success("Contact removed");
    } catch {
      toast.error("Failed to delete contact");
    }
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
        contacts={contacts}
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
