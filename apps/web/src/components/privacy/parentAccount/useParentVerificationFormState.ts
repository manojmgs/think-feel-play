/**
 * Raw form state for the parent-account verification step.
 *
 * No persistence or auth effects here; this hook only manages the mutable form
 * model and the refs used by the lifecycle hooks.
 */

import { useCallback, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from 'react';
import type {
  AccountMode,
  BannerState,
  BusyAction,
  ParentFieldErrors,
  ParentFieldKey,
  ParentFormValues,
} from './parentAccount.domain';

export type ParentVerificationFieldRefs = Record<ParentFieldKey, RefObject<HTMLInputElement | null>>;

export interface ParentVerificationFormStateApi {
  mode: AccountMode;
  values: ParentFormValues;
  showPassword: boolean;
  fieldErrors: ParentFieldErrors;
  banner: BannerState | null;
  busyAction: BusyAction;
  isBusy: boolean;
  refs: ParentVerificationFieldRefs;
  setMode: Dispatch<SetStateAction<AccountMode>>;
  setBanner: Dispatch<SetStateAction<BannerState | null>>;
  setBusyAction: Dispatch<SetStateAction<BusyAction>>;
  updateField: (field: ParentFieldKey, value: string) => void;
  clearFieldErrors: () => void;
  clearSensitiveFields: () => void;
  setValidationErrors: (errors: ParentFieldErrors, focusOrder: ParentFieldKey[]) => void;
  queueFocusField: (field: ParentFieldKey | null) => void;
  toggleShowPassword: () => void;
  toggleMode: () => void;
  completionHandledRef: MutableRefObject<boolean>;
  pendingFocusFieldRef: MutableRefObject<ParentFieldKey | null>;
  setValues: Dispatch<SetStateAction<ParentFormValues>>;
}

export function useParentVerificationFormState(): ParentVerificationFormStateApi {
  const [mode, setMode] = useState<AccountMode>('create');
  const [values, setValues] = useState<ParentFormValues>({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [banner, setBanner] = useState<BannerState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ParentFieldErrors>({});

  const completionHandledRef = useRef(false);
  const pendingFocusFieldRef = useRef<ParentFieldKey | null>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const refs = useMemo<ParentVerificationFieldRefs>(
    () => ({ fullName: fullNameRef, email: emailRef, password: passwordRef, confirmPassword: confirmPasswordRef }),
    [],
  );

  const updateField = useCallback((field: ParentFieldKey, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setBanner(null);
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const clearFieldErrors = useCallback(() => setFieldErrors({}), []);

  const clearSensitiveFields = useCallback(() => {
    setValues((current) => ({ ...current, password: '', confirmPassword: '' }));
  }, []);

  const setValidationErrors = useCallback((errors: ParentFieldErrors, focusOrder: ParentFieldKey[]) => {
    pendingFocusFieldRef.current = focusOrder.find((field) => errors[field]) ?? null;
    setFieldErrors(errors);
  }, []);

  const queueFocusField = useCallback((field: ParentFieldKey | null) => {
    pendingFocusFieldRef.current = field;
  }, []);

  const toggleShowPassword = useCallback(() => setShowPassword((current) => !current), []);

  const toggleMode = useCallback(() => {
    setBanner(null);
    clearFieldErrors();
    clearSensitiveFields();
    setMode((current) => (current === 'create' ? 'signin' : 'create'));
  }, [clearFieldErrors, clearSensitiveFields]);

  return {
    mode,
    values,
    showPassword,
    fieldErrors,
    banner,
    busyAction,
    isBusy: busyAction !== null,
    refs,
    setMode,
    setBanner,
    setBusyAction,
    updateField,
    clearFieldErrors,
    clearSensitiveFields,
    setValidationErrors,
    queueFocusField,
    toggleShowPassword,
    toggleMode,
    completionHandledRef,
    pendingFocusFieldRef,
    setValues,
  };
}
