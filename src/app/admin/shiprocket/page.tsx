"use client";

import React from "react";
import { DataTable } from "@/components/admin/DataTable";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const sampleShipments = [
  { id: "SR-9948291", orderId: "ORD-1092", courier: "Bluedart", status: "In Transit", destination: "Mumbai, MH" },
  { id: "SR-9948290", orderId: "ORD-1091", courier: "Delhivery", status: "Out for Delivery", destination: "Bengaluru, KA" },
  { id: "SR-9948289", orderId: "ORD-1090", courier: "Shadowfax", status: "Delivered", destination: "Delhi, DL" },
];

export default function AdminShiprocketPage() {
  const columns = [
    { header: "Shiprocket AWB", accessorKey: "id" as const },
    { header: "Order ID", accessorKey: "orderId" as const },
    { header: "Courier", accessorKey: "courier" as const },
    { header: "Destination", accessorKey: "destination" as const },
    {
      header: "Status",
      cell: (ship: (typeof sampleShipments)[0]) => (
        <Badge variant={ship.status === "Delivered" ? "success" : "brand"}>
          {ship.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Shiprocket Logistics</h1>
          <p className="text-xs text-muted">Manage courier partners, pickups and shipment tracking</p>
        </div>
        <Button size="sm">Sync Shiprocket API</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Active Shipments" value="24" />
        <StatCard title="Delivered Today" value="12" />
        <StatCard title="NDR / Exception Alerts" value="1" isPositive={false} />
      </div>

      <DataTable columns={columns} data={sampleShipments} />
    </div>
  );
}
