import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { getFormErrors } from "../api/errors";
import type { FormErrors } from "../api/errors";
import CenteredPage from "../components/CenteredPage";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { user, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Registering also logs the user in
  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
    } catch (error) {
      setErrors(getFormErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CenteredPage>
      <h1 className="h3 mb-4 text-center">Create an account</h1>
      {errors && (
        <div className="alert alert-danger" role="alert">
          {errors.message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <FormField
          label="Name"
          autoComplete="name"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors?.fields.name}
        />
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors?.fields.email}
        />
        <FormField
          label="Password (at least 8 characters)"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors?.fields.password}
        />
        <button className="btn btn-primary w-100" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-3 mb-0 text-center">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </CenteredPage>
  );
}
