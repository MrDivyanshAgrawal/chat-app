"use client";

import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-3xl font-bold">TARS Chat</h1>

      {/* When user is signed OUT */}
      <SignedOut>
        <div className="flex gap-4">
          <SignInButton mode="modal">
            <button className="bg-blue-600 text-white px-4 py-2 rounded">
              Sign In
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className="border px-4 py-2 rounded">
              Sign Up
            </button>
          </SignUpButton>
        </div>
      </SignedOut>

      {/* When user is signed IN */}
      <SignedIn>
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/chat"
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Go to Chat
          </Link>

          <UserButton afterSignOutUrl="/" />
        </div>
      </SignedIn>
    </div>
  );
}