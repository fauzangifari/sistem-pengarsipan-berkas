"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authenticate } from "./actions";
import type { LoginState } from "./actions";
import {
  Input,
  Button,
  TextField,
  Label,
  Spinner,
} from "@heroui/react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [state, dispatch, isPending] = useActionState<LoginState | undefined, FormData>(
    authenticate,
    undefined,
  );
  const [isVisible, setIsVisible] = useState(false);

  // Navigasi client-side saat login berhasil agar URL bar terupdate dengan benar
  useEffect(() => {
    if (state?.success) {
      router.replace("/dashboard");
    }
  }, [state?.success, router]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-neutral-50 p-6 font-sans overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary-100/40 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-accent-500/5 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: `radial-gradient(var(--primary-500) 0.5px, transparent 0.5px)`, backgroundSize: '24px 24px' }} 
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-[420px] z-10"
      >
        <div className="bg-white/80 backdrop-blur-md border border-neutral-200 rounded-2xl p-10 shadow-xl shadow-neutral-200/50">
          {/* BRI Branding Header */}
          <div className="mb-10 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500 mb-4 shadow-lg shadow-primary-500/20">
              <ShieldCheck size={24} className="text-white" />
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mb-2">
              BRI Archive
            </h1>
            <p className="text-neutral-500 text-sm font-normal">
              Sistem Informasi Arsip Berkas Lunas
            </p>
          </div>

          <form action={dispatch} className="space-y-6">
            <TextField isRequired>
              <Label className="text-[13px] font-semibold text-neutral-600 mb-2 block px-1">
                Username
              </Label>
              <Input
                name="username"
                placeholder="Masukkan username"
                autoComplete="username"
                className="h-11 border border-neutral-200 hover:border-primary-500 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all rounded-xl text-sm px-4 w-full bg-white/50 focus:outline-none"
              />
            </TextField>

            <TextField isRequired>
              <div className="flex justify-between items-center mb-2 px-1">
                <Label className="text-[13px] font-semibold text-neutral-600">
                  Password
                </Label>
                <button
                  type="button"
                  onClick={() => setIsVisible(!isVisible)}
                  className="text-[13px] font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                  {isVisible ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
              <Input
                name="password"
                placeholder="••••••••••••"
                type={isVisible ? "text" : "password"}
                autoComplete="current-password"
                className="h-11 border border-neutral-200 hover:border-primary-500 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all rounded-xl text-sm px-4 w-full bg-white/50 focus:outline-none"
              />
            </TextField>

            {state?.error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl bg-danger/5 p-4 border border-danger/20"
              >
                <p className="text-[13px] font-medium text-danger flex items-center gap-2">
                  <Lock size={14} /> {state.error}
                </p>
              </motion.div>
            )}

            <Button
              type="submit"
              isDisabled={isPending || state?.success}
              className="h-11 w-full bg-primary-500 text-white font-bold text-sm rounded-xl hover:bg-primary-600 shadow-lg shadow-primary-500/25 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {(isPending || state?.success) && <Spinner size="sm" color="current" className="text-white" />}
              {state?.success ? "Mengarahkan..." : "Masuk ke Dashboard"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
