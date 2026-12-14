import { FuelingBatchRepository } from "@/lib/repository/fuelingBatch/fuelingBatch";
import { FuelingBatchDetail } from "../components/detail/FuelingBatchDetail";
import { redirect } from "next/navigation";
import { DepartmentRepository } from "@/lib/repository/department/department";
import { PurchaseOrderRepository } from "@/lib/repository/purchaseOrder/purchaseOrder";
import { FuelRepository } from "@/lib/repository/fuel/fuel";

export default async function FuelingBatchDetailServerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fuelingBatch = await FuelingBatchRepository.findById(id);
  const allDepartments = await DepartmentRepository.findWithoutPagination!({
    isActive: true,
  });
  const allPurchaseOrders =
    await PurchaseOrderRepository.findWithoutPagination!({
      isActive: true,
    });
  const allFuels = await FuelRepository.findWithoutPagination!({});

  if (fuelingBatch) {
    return (
      <FuelingBatchDetail
        fuelingBatch={fuelingBatch}
        allDepartments={allDepartments}
        allPurchaseOrders={allPurchaseOrders.filter(
          (po) => po.outdated !== "all",
        )}
        allFuels={allFuels}
      />
    );
  }

  return redirect("/not-found");
}
