"use client";

import { Check, CheckCircle } from "@phosphor-icons/react";
import { useState } from "react";

const PWD_REQS: { id: string; label: string; test: (value: string) => boolean }[] = [
  { id: "len", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "At least one uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "num", label: "At least one number", test: (v) => /[0-9]/.test(v) },
];

/**
 * Formulário de senha — ainda não salva de verdade, só a tela com o
 * checklist de requisitos ao vivo (porte do artefato).
 */
export function PasswordCard() {
  const [newPassword, setNewPassword] = useState("");

  return (
    <div className="card">
      <div className="card-header">
        <p className="card-title">Password</p>
        <p className="card-description">Change the password you use to log in.</p>
      </div>
      <div className="card-content">
        <div className="field">
          <label className="label" htmlFor="current-password">Current password</label>
          <input id="current-password" className="input" type="password" />
        </div>
        <div className="field">
          <label className="label" htmlFor="new-password">New password</label>
          <input id="new-password" className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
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
        <button type="button" className="btn btn-default" style={{ width: "fit-content" }}>
          Update password
        </button>
      </div>
    </div>
  );
}
