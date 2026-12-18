"use client";

import { Check, CheckCircle } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { updatePassword } from "@/lib/auth/actions";

const PWD_REQS: { id: string; label: string; test: (value: string) => boolean }[] = [
  { id: "len", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "num", label: "At least one number", test: (v) => /[0-9]/.test(v) },
];

export function PasswordCard() {
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = await updatePassword(formData);

    if (result?.error) {
      setStatus("error");
      setError(result.error === "passwordTooShort" ? "Password must be at least 8 characters." : result.error);
      return;
    }

    setStatus("saved");
    setNewPassword("");
    event.currentTarget.reset();
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <p className="card-title">Password</p>
        <p className="card-description">Change the password you use to log in.</p>
      </div>
      <div className="card-content">
        <div className="field">
          <label className="label" htmlFor="new-password">New password</label>
          <input
            id="new-password"
            name="newPassword"
            className="input"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setStatus("idle");
            }}
          />
          <ul className="pwd-reqs">
            {PWD_REQS.map((req) => {
              const met = req.test(newPassword);
              const Icon = met ? CheckCircle : Check;
              return (
                <li key={req.id} className={met ? "met" : undefined}>
                  <Icon className="icon" />
                  {req.label}
                </li>
              );
            })}
          </ul>
        </div>
        {status === "error" && error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn btn-default" style={{ width: "fit-content" }} disabled={status === "saving"}>
          {status === "saving" ? "Updating..." : status === "saved" ? "Updated ✓" : "Update password"}
        </button>
      </div>
    </form>
  );
}
