"use client";

import { useActionState, useState } from "react";
import { authenticate } from "./actions";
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
  const [errorMessage, dispatch, isPending] = useActionState(
    authenticate,
    undefined,
  );
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-neutral-50 p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-[420px] z-10"
      >
        <div className="bg-white border border-neutral-200 rounded-lg p-10 shadow-sm">
          {/* BAM Branding Header */}
          <div className="mb-10 text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary-500 mb-4 shadow-sm">
              <ShieldCheck size={20} className="text-white" />
            </div>
            
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 mb-1.5">
              BAM Archive
            </h1>
            <p className="text-neutral-400 text-sm font-normal">
              Sistem Informasi Arsip Berkas Lunas
            </p>
          </div>

          <form action={dispatch} className="space-y-6">
            <TextField isRequired>
              <Label className="text-[13px] font-medium text-neutral-600 mb-2 block px-1">
                Username
              </Label>
              <Input
                name="username"
                placeholder="Masukkan username"
                className="h-10 border border-neutral-200 hover:border-primary-500 transition-colors rounded-md text-sm px-4 w-full bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </TextField>

            <TextField isRequired>
              <div className="flex justify-between items-center mb-2 px-1">
                <Label className="text-[13px] font-medium text-neutral-600">
                  Password
                </Label>
                <button
                  type="button"
                  onClick={() => setIsVisible(!isVisible)}
                  className="text-[13px] font-medium text-accent-500 hover:text-accent-600 transition-colors"
                >
                  {isVisible ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
              <Input
                name="password"
                placeholder="••••••••••••"
                type={isVisible ? "text" : "password"}
                className="h-10 border border-neutral-200 hover:border-primary-500 transition-colors rounded-md text-sm px-4 w-full bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </TextField>

            {errorMessage && (
              <div className="rounded-md bg-danger/10 p-3.5 border border-danger/20">
                <p className="text-[13px] font-medium text-danger flex items-center gap-2">
                  <Lock size={14} /> {errorMessage}
                </p>
              </div>
            )}

            <Button
              type="submit"
              isDisabled={isPending}
              className="h-10 w-full bg-primary-500 text-white font-medium text-sm rounded-md hover:bg-primary-600 transition-colors flex items-center justify-center gap-2"
            >
              {isPending && <Spinner size="sm" className="text-white" />}
              Masuk
            </Button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-xs text-neutral-400">
              &copy; {new Date().getFullYear()} Bank Artha Mulia.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
