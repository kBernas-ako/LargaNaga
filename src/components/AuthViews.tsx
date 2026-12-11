import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  accountEmailExists,
  authenticateAccount,
  DEFAULT_USER,
  saveAccount,
} from '../utils/storage';
import { PassengerType, UserProfile } from '../types';

interface WelcomeProps {
  tagline: string;
  welcomeTitle: string;
  onContinueGuest: () => void;
  onGoLogin: () => void;
  onGoSignup: () => void;
}

export const WelcomeView: React.FC<WelcomeProps> = ({
  tagline,
  welcomeTitle,
  onContinueGuest,
  onGoLogin,
  onGoSignup,
}) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#176b4d] via-[#15a471] to-[#0d4935] p-4 sm:p-6">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="relative bg-gradient-to-b from-[#eaf4ee] to-white px-6 pb-4 pt-8 text-center">
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#176b4d]/10 px-3 py-1 text-xs font-bold text-[#176b4d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Naga City Public Transit & Ride Planner
          </div>
          <img
            src="/assets/larga-naga-logo.png"
            alt="LargaNaga Logo"
            className="mx-auto h-36 w-auto object-contain"
          />
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#17211b]">
            {welcomeTitle}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#657069]">{tagline}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 border-y border-[#eaf4ee] bg-[#f4f7f2]/70 px-6 py-3 text-center text-[11px] font-semibold text-[#0d4935]">
          <div>Jeepney & E-Jeep</div>
          <div>Tricycle & E-Trike</div>
          <div>Naga City Only</div>
        </div>

        <div className="space-y-3 p-6">
          <button
            type="button"
            onClick={onContinueGuest}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16a471] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#16a471]/25 transition hover:bg-[#176b4d]"
          >
            <span>Continue as Guest</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onGoLogin}
            className="w-full rounded-2xl border-2 border-[#176b4d] bg-white px-5 py-3 text-sm font-bold text-[#0d4935] transition hover:bg-[#eaf4ee]"
          >
            Log In
          </button>

          <button
            type="button"
            onClick={onGoSignup}
            className="w-full rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] px-5 py-3 text-sm font-bold text-[#17211b] transition hover:bg-[#eaf4ee]"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

interface LoginProps {
  onBack: () => void;
  onSuccess: (user: UserProfile) => void;
  onGoSignup: () => void;
}

export const LoginView: React.FC<LoginProps> = ({
  onBack,
  onSuccess,
  onGoSignup,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const match = authenticateAccount(identifier, password);
    if (!match) {
      setError('Invalid email/mobile or password. Try the demo credentials below.');
      return;
    }
    onSuccess(match.profile);
  };

  const fillDemo = () => {
    setIdentifier(DEFAULT_USER.email);
    setPassword('jayjay123');
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#176b4d] via-[#15a471] to-[#0d4935] p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-b from-[#eaf4ee] to-white px-6 pb-4 pt-5 text-center">
          <button
            type="button"
            onClick={onBack}
            className="absolute left-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#0d4935] shadow-sm transition hover:bg-[#eaf4ee]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#176b4d]/10 px-3 py-1 text-xs font-bold text-[#176b4d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Commuter Login
          </div>
          <img
            src="/assets/larga-naga-logo.png"
            alt="LargaNaga"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h2 className="mt-1 text-2xl font-extrabold text-[#17211b]">Welcome Back</h2>
          <p className="text-xs font-medium text-[#657069]">
            Log in to plan rides, save trips, and track your Naga City commute
          </p>
        </div>

        <div className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">
                Email or Mobile Number
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Jayjo@jawjaw.com or 09123456789"
                required
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-4 py-3 text-sm text-[#17211b] outline-none focus:border-[#16a471] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-4 py-3 pr-11 text-sm text-[#17211b] outline-none focus:border-[#16a471] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657069]"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#16a471]/25 transition hover:bg-[#176b4d]"
            >
              <span>Log In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 rounded-2xl border border-dashed border-[#a9d5ba] bg-[#eaf4ee]/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-[#0d4935]">
                <span className="font-bold">Demo Account:</span> Jayjo@jawjaw.com / jayjay123
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="inline-flex items-center gap-1 rounded-lg bg-[#176b4d] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0d4935]"
              >
                <Sparkles className="h-3 w-3" />
                Fill
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-[#657069]">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onGoSignup}
              className="font-bold text-[#176b4d] hover:underline"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

interface SignupProps {
  onBack: () => void;
  onComplete: (user: UserProfile) => void;
}

const PASSENGER_TYPES: { id: PassengerType; desc: string }[] = [
  { id: 'Regular', desc: 'Standard Naga City fare' },
  { id: 'Student', desc: '20% Student discount with Valid ID' },
  { id: 'Senior', desc: '20% Senior Citizen discount' },
  { id: 'PWD', desc: '20% PWD discount with Valid ID' },
];

export const SignupView: React.FC<SignupProps> = ({ onBack, onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('18');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Prefer not to say'>('Male');
  const [address, setAddress] = useState('San Felipe, Naga City');
  const [passengerType, setPassengerType] = useState<PassengerType>('Student');
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [idName, setIdName] = useState<string>('');
  const [createdUser, setCreatedUser] = useState<UserProfile | null>(null);
  const [signupError, setSignupError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIdName(file.name);
    const reader = new FileReader();
    reader.onload = () => setIdPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');
    const cleanEmail = email.trim().toLowerCase();
    if (accountEmailExists(cleanEmail)) {
      setSignupError('An account with this email already exists. Please log in instead.');
      return;
    }
    setStep(2);
  };

  const finishSignup = () => {
    setSignupError('');
    const cleanEmail = email.trim().toLowerCase();
    if (accountEmailExists(cleanEmail)) {
      setSignupError('An account with this email already exists. Please log in instead.');
      setStep(1);
      return;
    }
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      firstName: firstName.trim() || 'Jepoy',
      lastName: lastName.trim() || 'Dizon',
      email: cleanEmail || `commuter${Date.now()}@larganaga.ph`,
      phone: phone.trim() || '09123456789',
      address: address.trim() || 'Centro, Naga City',
      dateOfBirth: '2008-06-07',
      age: Number(age) || 18,
      gender,
      passengerType,
      idVerified: Boolean(idName) || passengerType === 'Regular',
      idImageName: idName || undefined,
      isGuest: false,
      notificationsEnabled: true,
      rideAlerts: true,
      fareAlerts: true,
      language: 'en',
    };
    saveAccount({ profile, password: password || 'larganaga123' });
    setCreatedUser(profile);
    setStep(5);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#eaf4ee] via-[#f4f7f2] to-[#d4eadc] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        {step < 5 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step === 1 ? onBack() : setStep((s) => (s - 1) as any))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f7f2] text-[#0d4935] hover:bg-[#eaf4ee]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className={`h-2 w-7 rounded-full transition ${
                    n <= step ? 'bg-[#16a471]' : 'bg-[#eaf4ee]'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-[#657069]">Step {step}/4</span>
          </div>
        )}

        {step < 5 && (
          <div className="mt-2 text-center">
            <img
              src="/assets/larga-naga-logo.png"
              alt="LargaNaga"
              className="mx-auto h-20 w-auto object-contain"
            />
          </div>
        )}

        {step === 1 && (
          <form
            onSubmit={handleStep1Submit}
            className="mt-4 space-y-3"
          >
            <h2 className="text-lg font-extrabold text-[#17211b]">Create Your Account</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0d4935]">First Name</label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jepoy"
                  className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0d4935]">Last Name</label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Dizon"
                  className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jepoy@larganaga.ph"
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">Mobile Number</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
              />
            </div>
            {signupError && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {signupError}
              </div>
            )}
            <button
              type="submit"
              className="mt-2 w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#176b4d]"
            >
              Click to Continue
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="mt-4 space-y-4">
            <h2 className="text-lg font-extrabold text-[#17211b]">Personal Details</h2>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">Age</label>
              <input
                type="number"
                min={10}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0d4935]">
                Choose your Gender
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Male', 'Female', 'Prefer not to say'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                      gender === g
                        ? 'border-[#16a471] bg-[#eaf4ee] text-[#0d4935]'
                        : 'border-[#d4eadc] bg-white text-[#657069]'
                    }`}
                  >
                    {g === 'Prefer not to say' ? 'Other' : g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0d4935]">
                Naga City Barangay / Address
              </label>
              <select
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
              >
                <option>San Felipe, Naga City</option>
                <option>Concepcion Pequeña, Naga City</option>
                <option>Triangulo, Naga City</option>
                <option>Bagumbayan Sur, Naga City</option>
                <option>Peñafrancia, Naga City</option>
                <option>Del Rosario, Naga City</option>
                <option>Calauag, Naga City</option>
                <option>Sabang / Centro, Naga City</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#176b4d]"
            >
              Click to Continue
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="mt-4 space-y-3">
            <h2 className="text-lg font-extrabold text-[#17211b]">
              Choose Passenger Category
            </h2>
            <p className="text-xs text-[#657069]">
              Used automatically to calculate your Naga City jeepney & tricycle fares.
            </p>
            <div className="space-y-2">
              {PASSENGER_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPassengerType(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                    passengerType === item.id
                      ? 'border-[#16a471] bg-[#eaf4ee]'
                      : 'border-[#d4eadc] bg-white hover:bg-[#f4f7f2]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-[#17211b]">{item.id}</div>
                    <div className="text-xs text-[#657069]">{item.desc}</div>
                  </div>
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      passengerType === item.id
                        ? 'border-[#16a471] bg-[#16a471] text-white'
                        : 'border-[#a9d5ba]'
                    }`}
                  >
                    {passengerType === item.id && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#176b4d]"
            >
              Click to Continue
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="mt-4 space-y-4 text-center">
            <h2 className="text-lg font-extrabold text-[#17211b]">Scan your VALID ID</h2>
            <p className="text-xs text-[#657069]">
              {passengerType === 'Regular'
                ? 'Optional for Regular commuters — upload an ID for added account safety.'
                : `Required to verify your ${passengerType} 20% fare discount in Naga City.`}
            </p>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#a9d5ba] bg-[#f4f7f2] p-5 transition hover:border-[#16a471] hover:bg-[#eaf4ee]">
              {idPreview ? (
                <img
                  src={idPreview}
                  alt="Uploaded ID"
                  className="max-h-40 rounded-xl object-contain"
                />
              ) : (
                <img
                  src="/assets/id-scanner.png"
                  alt="Scan Valid ID"
                  className="h-28 w-28 object-contain opacity-80"
                />
              )}
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#0d4935] shadow-sm">
                <Upload className="h-3.5 w-3.5" />
                <span>{idName || 'Upload or Capture Valid ID'}</span>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={finishSignup}
              className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#176b4d]"
            >
              {idName ? 'Verify & Continue' : 'Click to Continue'}
            </button>
          </div>
        )}

        {step === 5 && createdUser && (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#eaf4ee] text-[#16a471]">
              <UserCheck className="h-10 w-10" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-[#17211b]">Done!</h2>
            <p className="mt-1 text-sm font-semibold text-[#0d4935]">
              Congrats on creating your account, {createdUser.firstName}!
            </p>
            <p className="mt-2 text-xs text-[#657069]">
              Passenger Type: <strong>{createdUser.passengerType}</strong> • Location:{' '}
              <strong>{createdUser.address}</strong>
            </p>
            <button
              type="button"
              onClick={() => onComplete(createdUser)}
              className="mt-6 w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#176b4d]"
            >
              Continue to LargaNaga Map
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
