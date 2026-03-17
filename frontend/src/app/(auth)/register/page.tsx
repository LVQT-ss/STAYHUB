"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GlassCard } from "@/components/guest/glass-card";
import { GlassInput } from "@/components/guest/glass-input";
import { GlassButton } from "@/components/guest/glass-button";
import {
  Building2,
  Mail,
  Lock,
  User,
  Phone,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

type TabValue = "guest" | "host";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = (searchParams.get("tab") as TabValue) || "guest";

  const [tab, setTab] = useState<TabValue>(defaultTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      // TODO: Replace with actual API call
      // const res = await axios.post('/api/auth/register', {
      //   name, email, phone, password, role: tab === 'host' ? 'HOST' : 'GUEST'
      // });

      toast.success("Account created successfully!");
      router.push("/login");
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back to home */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <GlassCard className="p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 mx-auto">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create an account</h1>
          <p className="text-sm text-white/50">
            Join StayHub and start your journey
          </p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl backdrop-blur-md bg-white/5 border border-white/10 p-1">
          <button
            onClick={() => setTab("guest")}
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
              tab === "guest"
                ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            Guest
          </button>
          <button
            onClick={() => setTab("host")}
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
              tab === "host"
                ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            Host
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-white/40 text-center">
          {tab === "guest"
            ? "Create a guest account to search and book properties"
            : "Create a host account to list your properties and earn income"}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <GlassInput
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<User className="h-4 w-4" />}
            required
          />

          <GlassInput
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="h-4 w-4" />}
            required
          />

          <GlassInput
            label="Phone Number"
            type="tel"
            placeholder="+84 123 456 789"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            icon={<Phone className="h-4 w-4" />}
            required
          />

          <div className="relative">
            <GlassInput
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="h-4 w-4" />}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] text-white/40 hover:text-white/70 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <GlassInput
            label="Confirm Password"
            type={showPassword ? "text" : "password"}
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            icon={<Lock className="h-4 w-4" />}
            required
          />

          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              required
              className="mt-1 h-4 w-4 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500/20"
            />
            <span className="text-xs text-white/50 leading-relaxed">
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-indigo-400 hover:text-indigo-300"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-indigo-400 hover:text-indigo-300"
              >
                Privacy Policy
              </Link>
            </span>
          </div>

          <GlassButton
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : tab === "host"
              ? "Create Host Account"
              : "Create Account"}
          </GlassButton>
        </form>

        {/* Sign in link */}
        <p className="text-center text-sm text-white/50">
          Already have an account?{" "}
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-indigo-400" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
