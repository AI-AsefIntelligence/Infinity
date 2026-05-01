import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { getAnonymousId, getSessionId, trackActivity } from "@/lib/telemetry";
import SEOHead from "@/components/SEOHead";
import GrainOverlay from "@/components/GrainOverlay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

// ───────── Validation schemas ─────────
const accountSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .max(72, "Max 72 characters")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[0-9]/, "Add a number"),
  firstName: z.string().trim().min(1, "Required").max(60),
  lastName: z.string().trim().max(60).optional().or(z.literal("")),
  preferredName: z.string().trim().max(60).optional().or(z.literal("")),
  dateOfBirth: z
    .string()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Invalid date")
    .optional()
    .or(z.literal("")),
});

const demographicsSchema = z.object({
  gender: z.string().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  occupation: z.string().trim().max(80).optional().or(z.literal("")),
  education: z.string().max(40).optional().or(z.literal("")),
  language: z.string().max(40).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
});

const interestsSchema = z.object({
  brandAffinity: z.array(z.string()).default([]),
  channels: z.array(z.string()).default([]),
  shoppingFrequency: z.string().max(40).optional().or(z.literal("")),
  spendBracket: z.string().max(40).optional().or(z.literal("")),
  source: z.string().max(60).optional().or(z.literal("")),
  marketingConsent: z.boolean().default(false),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms to continue" }),
  }),
});

type AccountForm = z.infer<typeof accountSchema>;
type DemographicsForm = z.infer<typeof demographicsSchema>;
type InterestsForm = z.infer<typeof interestsSchema>;

const BRANDS = [
  { id: "nova", label: "NOVA" },
  { id: "live-the-moment", label: "Live The Moment" },
  { id: "x-force", label: "X-Force" },
];

const CHANNELS = [
  { id: "email", label: "Email" },
  { id: "sms", label: "SMS" },
  { id: "whatsapp", label: "WhatsApp" },
];

const SOURCES = [
  "Instagram",
  "Facebook",
  "TikTok",
  "Friend / word of mouth",
  "Search engine",
  "Event / pop-up",
  "Press / blog",
  "Other",
];

// ───────── Helpers ─────────
const lastUTM = () => {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  return {
    utm_source: p.get("utm_source") ?? null,
    utm_medium: p.get("utm_medium") ?? null,
    utm_campaign: p.get("utm_campaign") ?? null,
  };
};

const STEP_TITLES = ["Account", "About you", "Interests"];

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [account, setAccount] = useState<AccountForm>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    preferredName: "",
    dateOfBirth: "",
  });
  const [demo, setDemo] = useState<DemographicsForm>({
    gender: "",
    country: "",
    city: "",
    occupation: "",
    education: "",
    language: "",
    phone: "",
  });
  const [interests, setInterests] = useState<InterestsForm>({
    brandAffinity: [],
    channels: ["email"],
    shoppingFrequency: "",
    spendBracket: "",
    source: "",
    marketingConsent: true,
    termsAccepted: false as unknown as true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const progress = useMemo(() => ((step + 1) / STEP_TITLES.length) * 100, [step]);

  const validateStep = (): boolean => {
    const next: Record<string, string> = {};
    let result;
    if (step === 0) result = accountSchema.safeParse(account);
    else if (step === 1) result = demographicsSchema.safeParse(demo);
    else result = interestsSchema.safeParse(interests);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const key = issue.path.join(".");
        if (!next[key]) next[key] = issue.message;
      });
      setErrors(next);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, STEP_TITLES.length - 1));
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    try {
      const utm = lastUTM();
      const fullName = [account.firstName, account.lastName].filter(Boolean).join(" ").trim();

      const { data: signUpRes, error: signUpErr } = await supabase.auth.signUp({
        email: account.email,
        password: account.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            display_name: account.preferredName || account.firstName || fullName,
            full_name: fullName,
            first_name: account.firstName,
            last_name: account.lastName,
            preferred_name: account.preferredName,
          },
        },
      });

      if (signUpErr) {
        toast({
          title: "Could not create account",
          description: signUpErr.message,
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }

      const userId = signUpRes.user?.id ?? null;

      // Upsert into crm_contacts (rich profile)
      const contactPayload = {
        user_id: userId,
        email: account.email,
        first_name: account.firstName || null,
        last_name: account.lastName || null,
        phone: demo.phone || null,
        gender: demo.gender || null,
        date_of_birth: account.dateOfBirth || null,
        country: demo.country || null,
        city: demo.city || null,
        occupation: demo.occupation || null,
        education: demo.education || null,
        language: demo.language || null,
        interests: interests.brandAffinity,
        brand_affinity: interests.brandAffinity,
        channels: interests.channels,
        shopping_frequency: interests.shoppingFrequency || null,
        spend_bracket: interests.spendBracket || null,
        signup_source_detail: interests.source || null,
        marketing_consent: interests.marketingConsent,
        is_subscribed: interests.marketingConsent,
        source: "signup",
        workspaces: ["brands"],
        first_anonymous_id: getAnonymousId(),
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
        signup_metadata: {
          preferred_name: account.preferredName || null,
          session_id: getSessionId(),
          user_agent: navigator.userAgent,
        },
      };

      const { data: contactRow, error: contactErr } = await supabase
        .from("crm_contacts")
        .insert(contactPayload)
        .select("id")
        .single();

      if (contactErr) {
        // Don't block — account was created. Surface a soft warning.
        // eslint-disable-next-line no-console
        console.warn("Contact insert failed", contactErr.message);
      }

      await trackActivity("signup", {
        workspace: "brands",
        title: "New member signed up",
        contact_id: contactRow?.id,
        metadata: {
          source: interests.source,
          brand_affinity: interests.brandAffinity,
          country: demo.country,
        },
      });

      setDone(true);
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ───────── Success screen ─────────
  if (done) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden px-4">
        <SEOHead title="Welcome — Infinite experience awaits" description="Your membership is ready." />
        <GrainOverlay />
        <motion.div
          className="relative z-10 max-w-xl text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1
            className="font-display font-black text-5xl sm:text-6xl tracking-tight mb-6"
            style={{
              background:
                "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--infinity-pink)))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundSize: "200% 200%",
              animation: "gradient-shift 4s ease infinite",
            }}
          >
            Welcome aboard.
          </h1>
          <p className="font-body text-muted-foreground mb-2">
            Check your email to confirm your account.
          </p>
          <p className="font-body text-muted-foreground/70 text-sm mb-10">
            You're now part of an infinite experience — early drops, priority access, and members-only editions are headed your way.
          </p>
          <Link
            to="/"
            className="btn-infinity rounded-full px-8 py-3 text-sm font-display font-semibold tracking-[0.22em] uppercase bg-background/70 text-foreground inline-block"
          >
            Begin your infinite experience
          </Link>
        </motion.div>
      </div>
    );
  }

  // ───────── Form steps UI ─────────
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <SEOHead
        title="Register for the infinite experience"
        description="Join the Trinity collective — NOVA, Live The Moment, X-Force. Limited slots."
      />
      <GrainOverlay />

      {/* Ambient gradient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 60%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(var(--infinity-pink)) 0%, transparent 60%)" }}
      />

      <div className="relative z-10 grid lg:grid-cols-2 min-h-screen">
        {/* ─── Left: storytelling ─── */}
        <aside className="hidden lg:flex flex-col justify-between p-12 xl:p-16 border-r border-border/40">
          <Link
            to="/"
            className="font-display font-black text-xl tracking-[0.3em] text-foreground/80 hover:text-foreground transition"
          >
            ∞ INFINITY
          </Link>

          <div>
            <p className="font-body text-xs tracking-[0.4em] text-muted-foreground uppercase mb-6">
              Members only
            </p>
            <h2
              className="font-display font-black text-5xl xl:text-6xl leading-[0.95] tracking-tight mb-8"
              style={{
                background:
                  "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--infinity-pink)))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundSize: "200% 200%",
                animation: "gradient-shift 6s ease infinite",
              }}
            >
              An infinite experience awaits.
            </h2>
            <ul className="space-y-4 font-body text-foreground/80 max-w-md">
              <li className="flex gap-3"><span className="text-primary">→</span> Early access to every Editions drop</li>
              <li className="flex gap-3"><span className="text-secondary">→</span> Priority Encounter ticketing</li>
              <li className="flex gap-3"><span className="text-[hsl(var(--infinity-pink))]">→</span> Member-only Trinity collaborations</li>
              <li className="flex gap-3"><span className="text-foreground/60">→</span> Personalised feed across NOVA, LTM and X-Force</li>
            </ul>
          </div>

          <p className="font-body text-xs tracking-[0.3em] text-muted-foreground/60 uppercase">
            Limited slots — by invitation curated
          </p>
        </aside>

        {/* ─── Right: wizard ─── */}
        <main className="flex flex-col px-4 sm:px-8 lg:px-12 xl:px-16 py-10 lg:py-16">
          <Link
            to="/"
            className="lg:hidden font-display font-black text-lg tracking-[0.3em] text-foreground/70 mb-8"
          >
            ∞ INFINITY
          </Link>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <span className="font-body text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
                Step {step + 1} of {STEP_TITLES.length} — {STEP_TITLES[step]}
              </span>
              <span className="font-body text-[10px] tracking-[0.3em] text-muted-foreground/60 uppercase">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-1" />
          </div>

          <div className="flex-1 max-w-xl w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                {step === 0 && (
                  <AccountStep
                    value={account}
                    onChange={setAccount}
                    errors={errors}
                  />
                )}
                {step === 1 && (
                  <DemographicsStep
                    value={demo}
                    onChange={setDemo}
                    errors={errors}
                  />
                )}
                {step === 2 && (
                  <InterestsStep
                    value={interests}
                    onChange={setInterests}
                    errors={errors}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 mt-10">
              <div className="flex gap-3">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleBack}
                    disabled={submitting}
                  >
                    ← Back
                  </Button>
                )}
                <Link
                  to="/"
                  className="text-xs font-body tracking-[0.2em] uppercase text-muted-foreground/70 hover:text-foreground self-center"
                >
                  Cancel
                </Link>
              </div>

              {step < STEP_TITLES.length - 1 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="btn-infinity rounded-full px-8 py-6 text-xs font-display font-semibold tracking-[0.22em] uppercase"
                >
                  Continue →
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-infinity rounded-full px-8 py-6 text-xs font-display font-semibold tracking-[0.22em] uppercase"
                >
                  {submitting ? "Creating..." : "Claim my slot"}
                </Button>
              )}
            </div>

            <p className="mt-6 text-xs text-muted-foreground/70 font-body">
              Already a member?{" "}
              <Link to="/" className="text-foreground hover:text-primary transition underline underline-offset-4">
                Return home
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

// ───────── Step components ─────────
const Field = ({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
      {label}
    </Label>
    {children}
    {hint && !error && <p className="text-[11px] text-muted-foreground/60">{hint}</p>}
    {error && <p className="text-[11px] text-destructive">{error}</p>}
  </div>
);

const AccountStep = ({
  value,
  onChange,
  errors,
}: {
  value: AccountForm;
  onChange: (v: AccountForm) => void;
  errors: Record<string, string>;
}) => (
  <>
    <h2 className="font-display font-black text-3xl sm:text-4xl tracking-tight mb-6">Create your account</h2>
    <div className="grid sm:grid-cols-2 gap-4">
      <Field id="firstName" label="First name" error={errors.firstName}>
        <Input id="firstName" value={value.firstName} maxLength={60} onChange={(e) => onChange({ ...value, firstName: e.target.value })} placeholder="Your first name" />
      </Field>
      <Field id="lastName" label="Last name (optional)" error={errors.lastName}>
        <Input id="lastName" value={value.lastName} maxLength={60} onChange={(e) => onChange({ ...value, lastName: e.target.value })} placeholder="Your last name" />
      </Field>
    </div>
    <Field id="preferredName" label="What should we call you? (optional)" error={errors.preferredName}>
      <Input id="preferredName" value={value.preferredName} maxLength={60} onChange={(e) => onChange({ ...value, preferredName: e.target.value })} placeholder="Preferred name" />
    </Field>
    <Field id="email" label="Email" error={errors.email}>
      <Input id="email" type="email" autoComplete="email" value={value.email} maxLength={255} onChange={(e) => onChange({ ...value, email: e.target.value })} placeholder="you@example.com" />
    </Field>
    <Field id="password" label="Password" error={errors.password} hint="At least 8 characters with upper, lower & number.">
      <Input id="password" type="password" autoComplete="new-password" value={value.password} maxLength={72} onChange={(e) => onChange({ ...value, password: e.target.value })} placeholder="••••••••" />
    </Field>
    <Field id="dateOfBirth" label="Date of birth (optional)" error={errors.dateOfBirth} hint="Helps us tailor experiences for your age group.">
      <Input id="dateOfBirth" type="date" value={value.dateOfBirth} onChange={(e) => onChange({ ...value, dateOfBirth: e.target.value })} />
    </Field>
  </>
);

const DemographicsStep = ({
  value,
  onChange,
  errors,
}: {
  value: DemographicsForm;
  onChange: (v: DemographicsForm) => void;
  errors: Record<string, string>;
}) => (
  <>
    <h2 className="font-display font-black text-3xl sm:text-4xl tracking-tight mb-2">A little about you</h2>
    <p className="font-body text-sm text-muted-foreground mb-6">All optional — but the more you share, the better we tailor your experience.</p>

    <div className="grid sm:grid-cols-2 gap-4">
      <Field id="gender" label="Gender" error={errors.gender}>
        <Select value={value.gender} onValueChange={(v) => onChange({ ...value, gender: v })}>
          <SelectTrigger id="gender"><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="female">Female</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="non-binary">Non-binary</SelectItem>
            <SelectItem value="other">Other</SelectItem>
            <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field id="phone" label="Phone (optional)" error={errors.phone}>
        <Input id="phone" type="tel" value={value.phone} maxLength={30} onChange={(e) => onChange({ ...value, phone: e.target.value })} placeholder="+880 ..." />
      </Field>
      <Field id="country" label="Country" error={errors.country}>
        <Input id="country" value={value.country} maxLength={80} onChange={(e) => onChange({ ...value, country: e.target.value })} placeholder="e.g. Bangladesh" />
      </Field>
      <Field id="city" label="City" error={errors.city}>
        <Input id="city" value={value.city} maxLength={80} onChange={(e) => onChange({ ...value, city: e.target.value })} placeholder="e.g. Dhaka" />
      </Field>
      <Field id="occupation" label="Occupation / industry" error={errors.occupation}>
        <Input id="occupation" value={value.occupation} maxLength={80} onChange={(e) => onChange({ ...value, occupation: e.target.value })} placeholder="e.g. Designer" />
      </Field>
      <Field id="education" label="Education level" error={errors.education}>
        <Select value={value.education} onValueChange={(v) => onChange({ ...value, education: v })}>
          <SelectTrigger id="education"><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="high-school">High school</SelectItem>
            <SelectItem value="undergraduate">Undergraduate</SelectItem>
            <SelectItem value="graduate">Graduate</SelectItem>
            <SelectItem value="postgraduate">Postgraduate</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field id="language" label="Preferred language" error={errors.language}>
        <Select value={value.language} onValueChange={(v) => onChange({ ...value, language: v })}>
          <SelectTrigger id="language"><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="bn">Bangla</SelectItem>
            <SelectItem value="hi">Hindi</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  </>
);

const InterestsStep = ({
  value,
  onChange,
  errors,
}: {
  value: InterestsForm;
  onChange: (v: InterestsForm) => void;
  errors: Record<string, string>;
}) => {
  const toggle = (key: "brandAffinity" | "channels", id: string) => {
    const arr = value[key];
    onChange({
      ...value,
      [key]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id],
    });
  };

  return (
    <>
      <h2 className="font-display font-black text-3xl sm:text-4xl tracking-tight mb-2">What moves you?</h2>
      <p className="font-body text-sm text-muted-foreground mb-6">We'll personalise drops, events and editions to your taste.</p>

      <Field id="brands" label="Which Trinity divisions interest you?" error={errors.brandAffinity}>
        <div className="flex flex-wrap gap-2">
          {BRANDS.map((b) => {
            const active = value.brandAffinity.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggle("brandAffinity", b.id)}
                className={`px-4 py-2 rounded-full text-xs font-display font-semibold tracking-[0.18em] uppercase border transition ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background/40 border-border text-foreground/70 hover:border-foreground/60"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field id="freq" label="How often do you shop?" error={errors.shoppingFrequency}>
          <Select value={value.shoppingFrequency} onValueChange={(v) => onChange({ ...value, shoppingFrequency: v })}>
            <SelectTrigger id="freq"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">A few times a year</SelectItem>
              <SelectItem value="rarely">Rarely</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field id="spend" label="Typical monthly spend on lifestyle" error={errors.spendBracket}>
          <Select value={value.spendBracket} onValueChange={(v) => onChange({ ...value, spendBracket: v })}>
            <SelectTrigger id="spend"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="<5k">Under 5,000 BDT</SelectItem>
              <SelectItem value="5k-15k">5,000 – 15,000</SelectItem>
              <SelectItem value="15k-50k">15,000 – 50,000</SelectItem>
              <SelectItem value="50k+">50,000+</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field id="channels" label="How would you like us to reach you?" error={errors.channels}>
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map((c) => {
            const active = value.channels.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle("channels", c.id)}
                className={`px-4 py-2 rounded-full text-xs font-display font-semibold tracking-[0.18em] uppercase border transition ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background/40 border-border text-foreground/70 hover:border-foreground/60"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </Field>

      <Field id="source" label="How did you hear about us?" error={errors.source}>
        <Select value={value.source} onValueChange={(v) => onChange({ ...value, source: v })}>
          <SelectTrigger id="source"><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            {SOURCES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="space-y-3 pt-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <Checkbox
            checked={value.marketingConsent}
            onCheckedChange={(c) => onChange({ ...value, marketingConsent: !!c })}
            className="mt-0.5"
          />
          <span className="text-sm text-foreground/80 font-body">
            Yes, send me drops, events and members-only updates.
          </span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <Checkbox
            checked={!!value.termsAccepted}
            onCheckedChange={(c) =>
              onChange({ ...value, termsAccepted: (!!c) as unknown as true })
            }
            className="mt-0.5"
          />
          <span className="text-sm text-foreground/80 font-body">
            I accept the Terms of Service and Privacy Policy.
          </span>
        </label>
        {errors.termsAccepted && <p className="text-[11px] text-destructive">{errors.termsAccepted}</p>}
      </div>
    </>
  );
};

export default Signup;
