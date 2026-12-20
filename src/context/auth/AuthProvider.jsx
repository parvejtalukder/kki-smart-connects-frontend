"use client";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { AuthContext } from "./AuthContext";
import { auth } from "@/config/config.firebase";
import apiFetch from "@/utils/apiFetch";

const googleProvider = new GoogleAuthProvider();

const getusersFromDB = async () => {
  try {
    const data = await apiFetch("/users/me");

    return { user: data.user ?? null, error: null };
  } catch (error) {
    console.error("getusersFromDB error:", error);
    return { user: null, error };
  }
};

const isBlockedAccountError = (error) =>
  error?.code === "ACCOUNT_BLOCKED" ||
  (error?.status === 403 && /blocked/i.test(error?.message || ""));

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const registerUser = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const signInUser = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const goWithGoogle = () => {
    return signInWithPopup(auth, googleProvider);
  };

  const sendReset = (email) => {
    const cleanEmail = String(email || "").trim();

    return sendPasswordResetEmail(auth, cleanEmail);
  };

  const logOut = () => {
    return signOut(auth);
  };

  const updateUser = (profile) => {
    if (!auth.currentUser) {
      throw new Error("No authenticated user.");
    }

    return updateProfile(auth.currentUser, profile);
  };

  const handleBlockedAccount = async (error) => {
    toast.error(
      error?.message ||
        "Your account has been blocked. Please contact the editorial team."
    );
    setUser(null);

    try {
      await signOut(auth);
    } catch (signOutError) {
      console.error("Blocked account sign out failed:", signOutError);
    }
  };

  const refreshUser = async () => {
    const { user: dbUser, error } = await getusersFromDB();

    if (isBlockedAccountError(error)) {
      await handleBlockedAccount(error);
      return null;
    }

    if (!dbUser) return null;

    setUser((previous) =>
      previous
        ? { ...previous, role: dbUser.role ?? null, dbUser }
        : previous
    );

    return dbUser;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (!currentUser) {
          setUser(null);
          return;
        }

        const { user: usersFromDB, error } = await getusersFromDB();

        if (isBlockedAccountError(error)) {
          await handleBlockedAccount(error);
          return;
        }

        setUser({
          ...currentUser,
          role: usersFromDB?.role ?? null,
          dbUser: usersFromDB,
        });
      } catch (error) {
        console.error("Auth state error:", error);
        setUser(currentUser);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const authInfo = {
    user,
    loading,
    setLoading,
    registerUser,
    signInUser,
    goWithGoogle,
    sendReset,
    logOut,
    updateUser,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
