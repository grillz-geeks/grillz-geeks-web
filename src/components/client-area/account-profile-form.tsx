"use client";

import { useState, type FormEvent } from "react";
import { saveProfileName } from "@/lib/account/account-actions";

export function AccountProfileForm({ initialName, email }: { initialName: string; email: string }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    await saveProfileName(new FormData(event.currentTarget));
    setStatus("saved");
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <p className="card-title">Profile</p>
      </div>
      <div className="card-content">
        <div className="field">
          <label className="label" htmlFor="account-name">Name</label>
          <input
            id="account-name"
            className="input"
            name="name"
            defaultValue={initialName}
            onChange={() => setStatus("idle")}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="account-email">Email</label>
          <input id="account-email" className="input" name="email" type="email" defaultValue={email} disabled />
        </div>
        <button type="submit" className="btn btn-default" style={{ width: "fit-content" }} disabled={status === "saving"}>
          {status === "saving" ? "Saving..." : status === "saved" ? "Saved ✓" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
