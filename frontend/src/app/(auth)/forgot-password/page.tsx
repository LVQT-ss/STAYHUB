"use client";

import { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassButton } from "@/components/guest/glass-button";
import { GlassInput } from "@/components/guest/glass-input";
import { api } from "@/lib/api";
import {
  ArrowLeft,
  Building2,
  Mail,
  Loader2,
  CheckCircle2,
  Send,
} from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
      toast.success("Reset link sent! Check your email.");
    } catch {
      toast.error("Failed to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back to login */}
      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>

      <GlassCard className="p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 mx-auto">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Forgot Password</h1>
          <p className="text-sm text-white/50 max-w-sm mx-auto">
            Enter your email address and we&apos;ll send you a link to reset
            your password.
          </p>
        </div>

        {sent ? (
          /* Success State */
          <div className="text-center space-y-4 py-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20 mx-auto">
              <CheckCircle2 className="h-8 w-8 text-green-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-white">
                Check Your Email
              </h2>
              <p className="text-sm text-white/50 max-w-sm mx-auto">
                We&apos;ve sent a password reset link to{" "}
                <span className="text-white font-medium">{email}</span>. Please
                check your inbox and follow the instructions.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-xs text-white/30">
                Didn&apos;t receive the email?
              </p>
              <GlassButton
                variant="default"
                onClick={() => {
                  setSent(false);
                  setEmail("");
                }}
              >
                Try Again
              </GlassButton>
            </div>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <GlassInput
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="h-4 w-4" />}
              required
            />

            <GlassButton
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading || !email}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Reset Link
                </>
              )}
            </GlassButton>
          </form>
        )}

        {/* Sign in link */}
        <p className="text-center text-sm text-white/50">
          Remember your password?{" "}
          <Link
            href="/login"
            className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            Sign in
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
