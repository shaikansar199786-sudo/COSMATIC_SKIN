"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Briefcase, Home, MapPin, Plus, Truck, X } from "lucide-react";
import type { UserAddress } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { FloatingField } from "./FloatingField";
import type { AddressFormState, AddressType, PincodeInfo } from "./types";

interface AddressStepProps {
  addresses: UserAddress[];
  selectedAddressId: string | "new";
  onSelectAddress: (id: string | "new") => void;
  formData: AddressFormState;
  onChangeForm: (updater: (prev: AddressFormState) => AddressFormState) => void;
  onPincodeChange: (val: string) => void;
  pincodeLoading: boolean;
  pincodeInfo: PincodeInfo | null;
  errors: Record<string, string>;
  clearFieldError: (field: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
  onSaveAddress?: (editingId?: string | null) => Promise<boolean>;
  isSavingAddress?: boolean;
  fieldRefs?: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
}

const ADDRESS_TYPES: Array<{ label: AddressType; icon: React.ComponentType<{ className?: string }> }> = [
  { label: "Home", icon: Home },
  { label: "Work", icon: Briefcase },
  { label: "Other", icon: MapPin },
];

export function AddressStep({
  addresses,
  selectedAddressId,
  onSelectAddress,
  formData,
  onChangeForm,
  onPincodeChange,
  pincodeLoading,
  pincodeInfo,
  errors,
  clearFieldError,
  onSaveAddress,
  isSavingAddress = false,
  fieldRefs,
}: AddressStepProps) {
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"saved" | "form">("form");

  const selectedAddress =
    selectedAddressId !== "new"
      ? addresses.find((a) => a.id === selectedAddressId) || null
      : null;

  // Open popup automatically if validation errors exist and no saved address is selected
  useEffect(() => {
    if (Object.keys(errors).length > 0 && !selectedAddress) {
      setModalTab(addresses.length > 0 ? "saved" : "form");
      setIsModalOpen(true);
    }
  }, [errors, selectedAddress, addresses.length]);

  // Close modal on Escape key
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        setEditingAddressId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const handleEditSaved = (e: React.MouseEvent, addr: UserAddress) => {
    e.stopPropagation();
    setEditingAddressId(addr.id);
    const [housePart, ...restStreet] = addr.street.split(",");
    onChangeForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone.replace("+91", "").replace(/\D/g, "").slice(-10),
      houseNo: restStreet.length > 0 ? housePart.trim() : "",
      street: restStreet.length > 0 ? restStreet.join(",").trim() : addr.street,
      landmark: "",
      postalCode: addr.postalCode,
      city: addr.city,
      state: addr.state,
      saveAsDefault: addr.isDefault,
    }));
    onPincodeChange(addr.postalCode);
    setModalTab("form");
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingAddressId(null);
    onChangeForm((prev) => ({
      ...prev,
      houseNo: "",
      street: "",
      landmark: "",
      postalCode: "",
      city: "",
      state: "",
      addressType: "Home",
      saveAsDefault: addresses.length === 0,
    }));
    setModalTab(addresses.length > 0 ? "saved" : "form");
    setIsModalOpen(true);
  };

  const handleSaveAndClose = async () => {
    if (!onSaveAddress) {
      setIsModalOpen(false);
      return;
    }
    const ok = await onSaveAddress(editingAddressId);
    if (ok) {
      setIsModalOpen(false);
      setEditingAddressId(null);
    }
  };

  const setRef = (key: string) => (el: HTMLInputElement | null) => {
    if (fieldRefs) {
      fieldRefs.current[key] = el;
    }
  };

  const cleanPhone = formData.phone.replace(/\D/g, "");

  return (
    <>
      <section
        aria-labelledby="checkout-step-address"
        className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E7EFE9] text-[#162B1F] text-xs font-semibold"
              aria-hidden="true"
            >
              1
            </span>
            <h2
              id="checkout-step-address"
              className="text-base font-semibold text-ink leading-tight"
            >
              Delivery address
            </h2>
          </div>

          <Link
            href="/account/addresses"
            className="text-xs font-medium text-[#2E6F40] hover:underline"
          >
            Manage addresses
          </Link>
        </div>

        {/* Show ONLY the selected address card (hidden by default until selected) */}
        {selectedAddress && (
          <div className="rounded-xl border border-[#2E6F40] bg-[#FAFDFB] p-4 flex items-start gap-3 mb-3.5">
            <span
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-[#2E6F40]"
              aria-hidden="true"
            >
              <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />
            </span>

            <div className="flex-1 min-w-0 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-ink">
                    {selectedAddress.fullName}
                  </span>
                  {selectedAddress.isDefault && (
                    <span className="rounded-md bg-[#E7EFE9] text-[#2E6F40] px-2 py-0.5 text-[10px] font-semibold">
                      Home · Default
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleEditSaved(e, selectedAddress)}
                  className="text-xs font-medium text-[#2E6F40] hover:underline px-1.5 py-0.5"
                  aria-label={`Edit address for ${selectedAddress.fullName}`}
                >
                  Edit
                </button>
              </div>
              <p className="text-muted leading-relaxed">
                {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state} –{" "}
                {selectedAddress.postalCode}
              </p>
              <p className="text-muted tabular-nums">
                +91 {selectedAddress.phone.replace("+91", "").trim()}
              </p>
            </div>
          </div>
        )}

        {/* + Add a new address button */}
        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2E6F40] hover:underline"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{selectedAddress ? "Change or add a new address" : "Add a new address"}</span>
        </button>
      </section>

      {/* Select / Add / Edit Address Popup Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="address-modal-title"
          onClick={() => {
            setIsModalOpen(false);
            setEditingAddressId(null);
          }}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E5EAE7] bg-white p-5 sm:p-6 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#EEF2EF] pb-3.5">
              <div>
                <h3 id="address-modal-title" className="text-base sm:text-lg font-semibold text-ink">
                  {editingAddressId
                    ? "Edit delivery address"
                    : modalTab === "saved"
                      ? "Select delivery address"
                      : "Add a new address"}
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  {modalTab === "saved"
                    ? "Choose a saved address or add a new one."
                    : "Enter your delivery details for fast doorstep shipping."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingAddressId(null);
                }}
                aria-label="Close address popup"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-ink transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Saved Addresses Picker (when user has saved addresses and is not editing) */}
            {addresses.length > 0 && !editingAddressId && (
              <div className="flex items-center gap-2 border-b border-[#EEF2EF] pb-3">
                <button
                  type="button"
                  onClick={() => setModalTab("saved")}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    modalTab === "saved"
                      ? "bg-[#E7EFE9] text-[#162B1F] font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  Saved addresses ({addresses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab("form")}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    modalTab === "form"
                      ? "bg-[#E7EFE9] text-[#162B1F] font-semibold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  + Add new address
                </button>
              </div>
            )}

            {/* Tab 1: Saved Addresses List */}
            {modalTab === "saved" && addresses.length > 0 && !editingAddressId ? (
              <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        onSelectAddress(addr.id);
                        setIsModalOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectAddress(addr.id);
                          setIsModalOpen(false);
                        }
                      }}
                      className={cn(
                        "cursor-pointer rounded-xl border p-4 transition-colors flex items-start gap-3",
                        isSelected
                          ? "border-[#2E6F40] bg-[#FAFDFB]"
                          : "border-[#E5EAE7] bg-white hover:border-[#B9CCC0]"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                          isSelected ? "border-[#2E6F40]" : "border-[#C4CEC8]"
                        )}
                      >
                        {isSelected && <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />}
                      </span>

                      <div className="flex-1 min-w-0 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-ink">{addr.fullName}</span>
                            {addr.isDefault && (
                              <span className="rounded-md bg-[#E7EFE9] text-[#2E6F40] px-2 py-0.5 text-[10px] font-semibold">
                                Home · Default
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleEditSaved(e, addr)}
                            className="text-xs font-medium text-[#2E6F40] hover:underline px-1.5 py-0.5"
                          >
                            Edit
                          </button>
                        </div>
                        <p className="text-muted leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} – {addr.postalCode}
                        </p>
                        <p className="text-muted tabular-nums">
                          +91 {addr.phone.replace("+91", "").trim()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Tab 2: Add / Edit Form Fields */
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <FloatingField
                    ref={setRef("fullName")}
                    id="checkout-fullName"
                    label="Recipient Full Name *"
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => {
                      onChangeForm((prev) => ({ ...prev, fullName: e.target.value }));
                      clearFieldError("fullName");
                    }}
                    error={errors.fullName}
                    isValid={formData.fullName.trim().length >= 2}
                  />

                  <FloatingField
                    ref={setRef("phone")}
                    id="checkout-phone"
                    label="10-Digit Mobile Number *"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    prefixText="+91"
                    value={formData.phone}
                    onChange={(e) => {
                      onChangeForm((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }));
                      clearFieldError("phone");
                    }}
                    error={errors.phone}
                    isValid={/^\d{10}$/.test(cleanPhone)}
                  />

                  <FloatingField
                    ref={setRef("houseNo")}
                    id="checkout-houseNo"
                    label="Flat / House No. / Building *"
                    type="text"
                    autoComplete="address-line1"
                    value={formData.houseNo}
                    onChange={(e) => {
                      onChangeForm((prev) => ({ ...prev, houseNo: e.target.value }));
                      clearFieldError("houseNo");
                    }}
                    error={errors.houseNo}
                    isValid={formData.houseNo.trim().length >= 2}
                  />

                  <FloatingField
                    ref={setRef("street")}
                    id="checkout-street"
                    label="Street / Area / Colony *"
                    type="text"
                    autoComplete="address-line2"
                    value={formData.street}
                    onChange={(e) => {
                      onChangeForm((prev) => ({ ...prev, street: e.target.value }));
                      clearFieldError("street");
                    }}
                    error={errors.street}
                    isValid={formData.street.trim().length >= 3}
                  />

                  <FloatingField
                    id="checkout-landmark"
                    label="Landmark (Optional)"
                    type="text"
                    value={formData.landmark}
                    onChange={(e) =>
                      onChangeForm((prev) => ({ ...prev, landmark: e.target.value }))
                    }
                    isValid={formData.landmark.trim().length > 0}
                  />

                  <FloatingField
                    ref={setRef("postalCode")}
                    id="checkout-postalCode"
                    label="6-Digit PIN Code *"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={formData.postalCode}
                    onChange={(e) => onPincodeChange(e.target.value)}
                    error={errors.postalCode}
                    isValid={/^\d{6}$/.test(formData.postalCode) && !errors.postalCode}
                    rightAdornment={
                      pincodeLoading ? (
                        <span
                          className="h-4 w-4 border-2 border-[#2E6F40] border-t-transparent rounded-full animate-spin"
                          aria-label="Checking PIN code"
                        />
                      ) : undefined
                    }
                  />

                  <FloatingField
                    ref={setRef("city")}
                    id="checkout-city"
                    label="City *"
                    type="text"
                    autoComplete="address-level2"
                    value={formData.city}
                    onChange={(e) => {
                      onChangeForm((prev) => ({ ...prev, city: e.target.value }));
                      clearFieldError("city");
                    }}
                    error={errors.city}
                    isValid={formData.city.trim().length >= 2}
                  />

                  <FloatingField
                    ref={setRef("state")}
                    id="checkout-state"
                    label="State *"
                    type="text"
                    autoComplete="address-level1"
                    value={formData.state}
                    onChange={(e) => {
                      onChangeForm((prev) => ({ ...prev, state: e.target.value }));
                      clearFieldError("state");
                    }}
                    error={errors.state}
                    isValid={formData.state.trim().length >= 2}
                  />
                </div>

                {/* Live Pincode Delivery Banner */}
                {pincodeInfo && (
                  <div
                    className="rounded-xl bg-[#E7EFE9] border border-[#CFE0D4] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#162B1F]"
                    role="status"
                  >
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-[#2E6F40] shrink-0" aria-hidden="true" />
                      <span>
                        Delivery by <strong>{pincodeInfo.deliveryDate}</strong> ({pincodeInfo.days})
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#2E6F40] shrink-0">
                      {pincodeInfo.city}
                    </span>
                  </div>
                )}

                {/* Address Type Chips */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2" role="group" aria-label="Address type">
                    <span className="text-xs font-medium text-muted mr-1">Save as:</span>
                    {ADDRESS_TYPES.map(({ label, icon: Icon }) => {
                      const active = formData.addressType === label;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() =>
                            onChangeForm((prev) => ({ ...prev, addressType: label }))
                          }
                          aria-pressed={active}
                          className={cn(
                            "inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full border text-xs font-medium transition-colors",
                            active
                              ? "border-[#162B1F] bg-[#162B1F] text-white"
                              : "border-[#DCE3DF] bg-white text-ink hover:border-[#2E6F40]"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EEF2EF]">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingAddressId(null);
                    }}
                    className="h-10 px-4 rounded-lg border border-[#DCE3DF] bg-white text-xs font-medium text-ink hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <Button
                    type="button"
                    isLoading={isSavingAddress}
                    onClick={handleSaveAndClose}
                    className="h-10 px-5 rounded-lg bg-[#3B6249] hover:bg-[#162B1F] text-white text-xs font-medium"
                  >
                    {editingAddressId ? "Update address" : "Save & use address"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
