import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Check } from 'lucide-react';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTrigger,
} from './ui/stepper';
import { NestedLocationMenu } from './NestedLocationMenu';
import { NestedRoleMenu } from './NestedRoleMenu';
import { getRoleCategories, getRoleLabel } from '../data/roles';
import {
  MarketPreferences,
  DatePostedPreference,
  ReviewCadence,
  LocationSelection,
  createDefaultMarketPreferences,
  evaluateReviewSchedule,
  formatSingleLocation,
  getLocationSelectionKey,
  getReviewDaysForCadence,
} from '../lib/marketPreferences';

export type MarketPreferenceStep = 1 | 2 | 3 | 4 | 5;

interface MarketPreferencesModalProps {
  isOpen: boolean;
  trackingSystem: 'industry' | 'academic';
  locationTree: Map<string, Map<string, Set<string>>>;
  initialPreferences: MarketPreferences;
  initialStep?: MarketPreferenceStep;
  hasResume?: boolean;
  cvFileName?: string;
  isUploadingCv?: boolean;
  onUploadCv?: (file: File) => Promise<void> | void;
  onClose: () => void;
  onSave: (prefs: MarketPreferences, options: { syncToolbarFilters: boolean; previewImmediately: boolean }) => void;
}

const STEPS: MarketPreferenceStep[] = [1, 2, 3, 4, 5];

const DATE_POSTED_OPTIONS: Array<{ value: DatePostedPreference; label: string }> = [
  { value: '24h', label: 'Past 24 hours' },
  { value: '7d', label: 'Past week' },
  { value: '15d', label: 'Past 15 days' },
  { value: '30d', label: 'Past month' },
  { value: '', label: 'Any time' },
];

const CADENCE_OPTIONS: Array<{ id: ReviewCadence; label: string }> = [
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekends', label: 'Weekends only' },
  { id: 'daily', label: 'Every day' },
  { id: 'custom', label: 'Custom' },
];

const DAY_BUTTONS = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

function serializeComparablePrefs(prefs: MarketPreferences): string {
  const roles = Array.isArray(prefs.targetRoles) && prefs.targetRoles.length > 0
    ? [...prefs.targetRoles].sort()
    : prefs.targetRole
      ? [prefs.targetRole]
      : [];
  const locations = Array.isArray(prefs.locations) && prefs.locations.length > 0
    ? prefs.locations.map((loc) => getLocationSelectionKey(loc)).sort()
    : (prefs.continent || prefs.country || prefs.city)
      ? [getLocationSelectionKey(prefs)]
      : [];
  const days = [...(prefs.reviewDays || [])].sort((a, b) => a - b);
  return JSON.stringify({
    targetRoles: roles,
    newGradOnly: Boolean(prefs.newGradOnly),
    visaSponsorship: Boolean(prefs.visaSponsorship),
    customFocusNote: (prefs.customFocusNote || '').trim(),
    continent: prefs.continent || '',
    country: prefs.country || '',
    city: prefs.city || '',
    locations,
    datePosted: prefs.datePosted || '',
    reviewCadence: prefs.reviewCadence,
    reviewDays: days,
    reviewTime: prefs.reviewTime || '',
  });
}

function normalizeInitialDraft(prefs: MarketPreferences): MarketPreferences {
  if (prefs.updatedAt === 0) {
    return {
      ...createDefaultMarketPreferences(),
      enabled: true,
      datePosted: '',
      reviewDays: [],
      reviewTime: '',
    };
  }
  const roles =
    Array.isArray(prefs.targetRoles) && prefs.targetRoles.length > 0
      ? [...prefs.targetRoles]
      : prefs.targetRole
        ? [prefs.targetRole]
        : [];
  const locations =
    Array.isArray(prefs.locations) && prefs.locations.length > 0
      ? prefs.locations.map((l) => ({ ...l }))
      : (prefs.continent || prefs.country || prefs.city)
        ? [{ continent: prefs.continent, country: prefs.country, city: prefs.city }]
        : [];
  return {
    ...prefs,
    enabled: true,
    visaSponsorship: Boolean(prefs.visaSponsorship),
    targetRoles: roles,
    targetRole: roles[0] || '',
    locations,
    continent: locations[0]?.continent || '',
    country: locations[0]?.country || '',
    city: locations[0]?.city || '',
  };
}

export function MarketPreferencesModal({
  isOpen,
  trackingSystem,
  locationTree,
  initialPreferences,
  initialStep = 1,
  hasResume = false,
  cvFileName,
  isUploadingCv = false,
  onUploadCv,
  onClose,
  onSave,
}: MarketPreferencesModalProps) {
  const isPreviouslySaved = initialPreferences.updatedAt > 0;
  const [draft, setDraft] = useState<MarketPreferences>(() => normalizeInitialDraft(initialPreferences));
  const [step, setStep] = useState<MarketPreferenceStep>(initialStep);
  const [roleSelected, setRoleSelected] = useState<boolean>(true);
  const [locationSelected, setLocationSelected] = useState<boolean>(isPreviouslySaved);
  const [dateSelected, setDateSelected] = useState<boolean>(isPreviouslySaved);
  const [cadenceSelected, setCadenceSelected] = useState<boolean>(isPreviouslySaved);
  const [timeSelected, setTimeSelected] = useState<boolean>(isPreviouslySaved);
  const [didReset, setDidReset] = useState<boolean>(false);
  const [step1ExplicitRoleChoice, setStep1ExplicitRoleChoice] = useState<boolean>(false);
  const [cvUpdatedInModal, setCvUpdatedInModal] = useState<boolean>(false);
  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const savedBefore = initialPreferences.updatedAt > 0;
    setDraft(normalizeInitialDraft(initialPreferences));
    setStep(initialStep);
    setRoleSelected(true);
    setLocationSelected(savedBefore);
    setDateSelected(savedBefore);
    setCadenceSelected(savedBefore);
    setTimeSelected(savedBefore);
    setDidReset(false);
    setStep1ExplicitRoleChoice(false);
    setCvUpdatedInModal(false);
  }, [isOpen, initialPreferences, initialStep]);

  const initialComparable = useMemo(
    () => serializeComparablePrefs(normalizeInitialDraft(initialPreferences)),
    [initialPreferences]
  );

  if (!isOpen) return null;

  const schedulePreview = evaluateReviewSchedule({
    ...draft,
    reviewTime: draft.reviewTime || '08:00',
  });
  const hasAnyAdjustment =
    serializeComparablePrefs(draft) !== initialComparable || cvUpdatedInModal;
  const scheduleSelected =
    cadenceSelected &&
    (draft.reviewCadence !== 'custom' || draft.reviewDays.length > 0) &&
    timeSelected &&
    Boolean(draft.reviewTime);
  const allConditionsSelected =
    roleSelected && locationSelected && dateSelected && scheduleSelected;

  const hasStep1Change =
    draft.targetRoles.length > 0 ||
    draft.newGradOnly ||
    draft.customFocusNote.trim().length > 0 ||
    draft.visaSponsorship ||
    step1ExplicitRoleChoice;
  const isFirstTimeSetup = !isPreviouslySaved || didReset;
  const canNext = !isFirstTimeSetup
    ? true
    : step === 1
      ? hasStep1Change
      : step === 2
        ? locationSelected
        : step === 3
          ? dateSelected
          : true;

  const canDone = allConditionsSelected;
  const shouldPersistOnDone = !(isPreviouslySaved && initialPreferences.enabled && !didReset && !hasAnyAdjustment);

  const selectedRoleLabels: string[] = [];
  for (const roleVal of draft.targetRoles) {
    selectedRoleLabels.push(getRoleLabel(roleVal, trackingSystem));
  }
  if (trackingSystem === 'industry' && draft.newGradOnly) {
    selectedRoleLabels.push('New Grad');
  }
  if (roleSelected && selectedRoleLabels.length === 0) {
    selectedRoleLabels.push('All Roles');
  }

  const selectedLocationLabels: string[] = draft.locations.map((loc) =>
    formatSingleLocation(loc)
  );
  if (locationSelected && selectedLocationLabels.length === 0) {
    selectedLocationLabels.push('All Locations');
  }

  const handleToggleRole = (roleValue: string) => {
    setRoleSelected(true);
    setDraft((prev) => {
      const exists = prev.targetRoles.includes(roleValue);
      const nextRoles = exists
        ? prev.targetRoles.filter((r) => r !== roleValue)
        : [...prev.targetRoles, roleValue];
      return {
        ...prev,
        targetRoles: nextRoles,
        targetRole: nextRoles[0] || '',
      };
    });
  };

  const handleClearAllRoles = () => {
    setRoleSelected(true);
    setStep1ExplicitRoleChoice(true);
    setDraft((prev) => ({
      ...prev,
      targetRoles: [],
      targetRole: '',
    }));
  };

  const handleToggleLocation = (loc: LocationSelection) => {
    setLocationSelected(true);
    const key = getLocationSelectionKey(loc);
    setDraft((prev) => {
      const exists = prev.locations.some((item) => getLocationSelectionKey(item) === key);
      const nextLocations = exists
        ? prev.locations.filter((item) => getLocationSelectionKey(item) !== key)
        : [...prev.locations, loc];
      const first = nextLocations[0];
      return {
        ...prev,
        locations: nextLocations,
        continent: first?.continent || '',
        country: first?.country || '',
        city: first?.city || '',
      };
    });
  };

  const handleClearAllLocations = () => {
    setLocationSelected(true);
    setDraft((prev) => ({
      ...prev,
      locations: [],
      continent: '',
      country: '',
      city: '',
    }));
  };

  const handleCadenceChange = (cadence: ReviewCadence) => {
    setCadenceSelected(true);
    setDraft((prev) => ({
      ...prev,
      reviewCadence: cadence,
      reviewDays:
        cadence === 'custom'
          ? prev.reviewCadence === 'custom'
            ? prev.reviewDays
            : []
          : getReviewDaysForCadence(cadence, prev.reviewDays),
    }));
  };

  const handleToggleDay = (dayNum: number) => {
    setCadenceSelected(true);
    setDraft((prev) => {
      const exists = prev.reviewDays.includes(dayNum);
      const nextDays = exists
        ? prev.reviewDays.filter((d) => d !== dayNum)
        : [...prev.reviewDays, dayNum];
      return {
        ...prev,
        reviewCadence: 'custom',
        reviewDays: nextDays.sort((a, b) => a - b),
      };
    });
  };

  const handleReset = () => {
    setDraft({
      ...createDefaultMarketPreferences(),
      enabled: true,
      datePosted: '',
      reviewDays: [],
      reviewTime: '',
    });
    setRoleSelected(true);
    setLocationSelected(false);
    setDateSelected(false);
    setCadenceSelected(false);
    setTimeSelected(false);
    setDidReset(true);
    setStep1ExplicitRoleChoice(false);
    setCvUpdatedInModal(false);
    setStep(1);
  };

  const handleDoneClick = () => {
    if (!canDone) return;
    if (!shouldPersistOnDone) {
      onClose();
      return;
    }
    onSave(
      {
        ...draft,
        enabled: true,
        targetRole: draft.targetRoles[0] || '',
        updatedAt: Date.now(),
      },
      {
        syncToolbarFilters: false,
        previewImmediately: schedulePreview.isWindowOpen,
      }
    );
  };

  const stepTitle =
    step === 1
      ? 'Target Role'
      : step === 2
        ? 'Location'
        : step === 3
          ? 'Date Posted'
          : step === 4
            ? 'Upload your CV (Optional)'
            : 'Schedule';

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#121722]/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropMouseDownRef.current = false;
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-automation-modal-title"
        className="bg-white border border-[#efefef] rounded-2xl shadow-2xl w-full max-w-md h-[460px] max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Header without Toggle Switch */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#efefef] flex items-center justify-between gap-3 shrink-0">
          <h3 id="job-automation-modal-title" className="text-base font-bold text-[#121722]">
            Job Alert
          </h3>

          <button
            type="button"
            aria-label="Close Job Alert"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#777c86] hover:text-[#121722] hover:bg-[#faf9f7] text-base leading-none flex items-center justify-center transition-colors cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Horizontal 1 2 3 4 5 Stepper (aligned with AI Evaluator styling) */}
        <div className="px-5 sm:px-6 py-3 border-b border-[#efefef] bg-[#faf9f7]/60 shrink-0">
          <Stepper
            value={step}
            onValueChange={(val) => setStep(val as MarketPreferenceStep)}
            orientation="horizontal"
            indicators={{
              completed: <Check className="size-3.5" />,
            }}
          >
            <StepperNav className="w-full flex items-center">
              {STEPS.map((num, idx) => (
                <StepperItem key={num} step={num} className="flex items-center">
                  <StepperTrigger
                    aria-label={`Step ${num}`}
                    className="p-0 rounded-full shrink-0"
                  >
                    <StepperIndicator className="size-7 text-xs font-bold border border-[#e5e7eb] bg-[#f3f4f6] text-[#6b7280] data-[state=active]:bg-[#121722] data-[state=active]:text-white data-[state=active]:border-[#121722] data-[state=completed]:bg-[#121722] data-[state=completed]:text-white data-[state=completed]:border-[#121722] transition-colors shrink-0 rounded-full shadow-2xs">
                      {num}
                    </StepperIndicator>
                  </StepperTrigger>
                  {idx < STEPS.length - 1 && (
                    <StepperSeparator className="mx-2 h-[2px] flex-1 bg-[#e5e7eb]" />
                  )}
                </StepperItem>
              ))}
            </StepperNav>
          </Stepper>
        </div>

        {/* Fixed-Height Streamlined Single-Parameter Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1 flex flex-col justify-start">
          <div className="space-y-3 animate-in fade-in duration-150">
            {/* Option Page Header */}
            <div>
              <h4 className="text-sm font-bold text-[#121722]">{stepTitle}</h4>
            </div>

            {step === 1 ? (
              <div className="space-y-3">
                <NestedRoleMenu
                  roleCategories={getRoleCategories(trackingSystem)}
                  typeFilter={draft.targetRoles[0] || ''}
                  onSelectType={(val) => {
                    if (val) {
                      handleToggleRole(val);
                    } else {
                      handleClearAllRoles();
                    }
                  }}
                  multiSelect
                  selectedTypes={draft.targetRoles}
                  onToggleMultiType={handleToggleRole}
                  onClearAllTypes={handleClearAllRoles}
                  showNewGradOption={trackingSystem === 'industry'}
                  newGradFilter={draft.newGradOnly}
                  onToggleNewGrad={() => {
                    setRoleSelected(true);
                    setDraft((prev) => ({ ...prev, newGradOnly: !prev.newGradOnly }));
                  }}
                  onClearNewGrad={() =>
                    setDraft((prev) => ({ ...prev, newGradOnly: false }))
                  }
                  emptyLabel={roleSelected ? 'All Roles' : 'Select Target Role'}
                  hasSelection={roleSelected}
                  hideIcon
                  className="w-full sm:w-full sm:max-w-none xl:max-w-none"
                />
                {selectedRoleLabels.length > 0 && (
                  <p className="text-xs text-[#525866] leading-relaxed">
                    selected: {selectedRoleLabels.join(', ')}
                  </p>
                )}
                <input
                  type="text"
                  value={draft.customFocusNote}
                  onChange={(e) => {
                    if (e.target.value.trim()) setRoleSelected(true);
                    setDraft((prev) => ({ ...prev, customFocusNote: e.target.value }));
                  }}
                  placeholder={
                    trackingSystem === 'academic'
                      ? 'Keywords (e.g. Machine Learning, Bioinformatics)'
                      : 'Keywords (e.g. React, LLMs)'
                  }
                  maxLength={120}
                  className="w-full h-[38px] px-3.5 rounded-lg border border-[#efefef] bg-[#faf9f7] text-[13px] text-[#121722] placeholder:text-[#a5a5a5] focus:outline-none focus:border-[#0068f9] focus:bg-white transition-colors"
                />
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#faf9f7] border border-[#efefef]">
                  <span className="text-xs font-medium text-[#121722]">Visa Sponsorship</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.visaSponsorship}
                    aria-label="Visa Sponsorship"
                    onClick={() => {
                      setRoleSelected(true);
                      setDraft((prev) => ({
                        ...prev,
                        visaSponsorship: !prev.visaSponsorship,
                      }));
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      draft.visaSponsorship ? 'bg-[#0068f9]' : 'bg-[#d9dce3]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        draft.visaSponsorship ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="space-y-3">
                <NestedLocationMenu
                  locationTree={locationTree}
                  continentFilter={draft.continent}
                  countryFilter={draft.country}
                  cityFilter={draft.city}
                  onSelectContinent={() => {}}
                  onSelectCountry={() => {}}
                  onSelectCity={() => {}}
                  multiSelect
                  selectedLocations={draft.locations}
                  onToggleMultiLocation={handleToggleLocation}
                  onClearAllLocations={handleClearAllLocations}
                  emptyLabel={locationSelected ? 'All Locations' : 'Select Location'}
                  hasSelection={locationSelected}
                  hideIcon
                  className="w-full sm:w-full sm:max-w-none xl:max-w-none"
                />
                {selectedLocationLabels.length > 0 && (
                  <p className="text-xs text-[#525866] leading-relaxed">
                    selected: {selectedLocationLabels.join(', ')}
                  </p>
                )}
              </div>
            ) : step === 3 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DATE_POSTED_OPTIONS.map((opt) => {
                  const selected = dateSelected && draft.datePosted === opt.value;
                  return (
                    <button
                      key={opt.value || 'any'}
                      type="button"
                      onClick={() => {
                        setDateSelected(true);
                        setDraft((prev) => ({
                          ...prev,
                          datePosted: opt.value,
                        }));
                      }}
                      className={`h-10 px-3.5 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#e8f1ff] border-[#0068f9]/40 text-[#0068f9]'
                          : 'bg-[#faf9f7] border-[#efefef] text-[#121722] hover:bg-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : step === 4 ? (
              <div className="space-y-3">
                {hasResume ? (
                  <div className="h-[38px] px-3.5 rounded-lg border border-[#efefef] bg-[#faf9f7] flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[#121722] truncate">
                      {cvFileName || 'Uploaded CV.pdf'}
                    </span>
                    <label
                      htmlFor="job-automation-cv-replace"
                      className={`text-xs font-semibold text-[#0068f9] hover:underline shrink-0 cursor-pointer ${
                        isUploadingCv ? 'opacity-60 pointer-events-none' : ''
                      }`}
                    >
                      {isUploadingCv ? 'Uploading...' : 'Replace'}
                      <input
                        id="job-automation-cv-replace"
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        disabled={isUploadingCv}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file && onUploadCv) {
                            await onUploadCv(file);
                            setCvUpdatedInModal(true);
                          }
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <label
                    htmlFor="job-automation-cv-upload"
                    className={`h-[38px] px-3.5 rounded-lg border border-[#efefef] bg-[#faf9f7] hover:bg-white hover:border-[#0068f9]/40 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isUploadingCv ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <span className="text-[13px] text-[#777c86] truncate">
                      {isUploadingCv ? 'Uploading CV...' : 'Upload your CV (PDF)'}
                    </span>
                    <span className="text-xs font-semibold text-[#0068f9] shrink-0">
                      Browse
                    </span>
                    <input
                      id="job-automation-cv-upload"
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      disabled={isUploadingCv}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file && onUploadCv) {
                          await onUploadCv(file);
                          setCvUpdatedInModal(true);
                        }
                      }}
                    />
                  </label>
                )}
                <p className="text-xs text-[#777c86] leading-relaxed">
                  Adding your CV unlocks match scores on job cards and helps tailor alerts to your skills and experience.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {CADENCE_OPTIONS.map((opt) => {
                    const active = cadenceSelected && draft.reviewCadence === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleCadenceChange(opt.id)}
                        className={`h-9 px-3 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e8f1ff] border-[#0068f9]/40 text-[#0068f9]'
                            : 'bg-[#faf9f7] border-[#efefef] text-[#121722] hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {cadenceSelected && draft.reviewCadence === 'custom' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {DAY_BUTTONS.map(({ day, label }) => {
                      const selected = draft.reviewDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleDay(day)}
                          className={`h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0068f9] text-white border-[#0068f9]'
                              : 'bg-white text-[#777c86] border-[#efefef] hover:text-[#121722]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#faf9f7] border border-[#efefef]">
                  <span className="text-xs font-medium text-[#121722]">Display time</span>
                  <input
                    type="time"
                    value={draft.reviewTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTimeSelected(Boolean(val));
                      setDraft((prev) => ({
                        ...prev,
                        reviewTime: val,
                      }));
                    }}
                    className="h-8 px-2.5 rounded-lg border border-[#efefef] bg-white text-xs font-semibold text-[#121722] focus:outline-none focus:border-[#0068f9]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Streamlined Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#efefef] bg-[#faf9f7]/60 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="h-[38px] px-3 rounded-lg text-[13px] font-medium text-[#777c86] hover:text-[#121722] hover:bg-white border border-transparent hover:border-[#efefef] transition-colors cursor-pointer"
          >
            Reset
          </button>

          <div className="flex items-center gap-2.5">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as MarketPreferenceStep) : 1))}
                className="h-[38px] w-[100px] px-4 rounded-lg border border-[#efefef] bg-white hover:bg-[#faf9f7] text-[13px] font-medium text-[#121722] transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                Back
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                disabled={!canNext}
                onClick={() => {
                  if (!canNext) return;
                  setStep((prev) => (prev < 5 ? ((prev + 1) as MarketPreferenceStep) : 5));
                }}
                className="h-[38px] w-[120px] px-4 rounded-lg bg-[#0068f9] hover:bg-[#024bb1] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:bg-[#0068f9]/40 disabled:hover:bg-[#0068f9]/40 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center shrink-0"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                disabled={!canDone}
                onClick={handleDoneClick}
                className="h-[38px] w-[120px] px-4 rounded-lg bg-[#0068f9] hover:bg-[#024bb1] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:bg-[#0068f9]/40 disabled:hover:bg-[#0068f9]/40 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center shrink-0"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
