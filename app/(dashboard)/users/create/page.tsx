"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Field } from "@/components/domain/field";
import { ErrorText } from "@/components/domain/error-text";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function CreateUserPage() {
  const router = useRouter();
  const { push } = useToast();
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ email: "", fullName: "", role: "lab_technician", password: "" });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const res = await apiRequest<{ id: string }>("/api/v1/users", {
        method: "POST",
        body: form,
      });
      push("User created", "User added successfully.", "success");
      router.push(`/users/${res.data.id}`);
    } catch (e) {
      setError((e as Error).message);
      push("Create failed", (e as Error).message, "error");
    }
  };

  return (
    <PageSection
      title="Create User"
      subtitle="Add a new user account"
      actions={
        <Button variant="secondary" size="sm" onClick={() => router.push("/users")}>
          ← Back
        </Button>
      }
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={submit}>
        <Field label="Full Name">
          <Input
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Dr. Jane Smith"
            required
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="user@lab.com"
            required
          />
        </Field>
        <Field label="Role">
          <Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
            <option value="lab_admin">Lab Admin</option>
            <option value="pathologist">Pathologist</option>
            <option value="lab_technician">Lab Technician</option>
            <option value="phlebotomist">Phlebotomist</option>
            <option value="compliance_officer">Compliance Officer</option>
            <option value="read_only">Read Only</option>
          </Select>
        </Field>
        <Field label="Initial Password" hint="Minimum 6 characters. User can change it later.">
          <Input
            type="password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            placeholder="Set initial password"
          />
        </Field>
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <div className="md:col-span-2 flex gap-3">
          <Button type="submit">Create User</Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/users")}>Cancel</Button>
        </div>
      </form>
    </PageSection>
  );
}
