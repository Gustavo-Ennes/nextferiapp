import { TitleTypography } from "../../components/TitleTypography";
import { Container } from "@mui/material";
import { PurchaseOrderRepository } from "@/lib/repository/purchaseOrder/purchaseOrder";
import { PurchaseOrderUpdatePage } from "../components/PurchaseOrderUpdate/PurchaseOrderUpdate";
import { SupplierRepository } from "@/lib/repository/supplier/supplier";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PurchaseOrderFormPage() {
  const purchaseOrders = await PurchaseOrderRepository.findWithoutPagination!(
    {},
  );
  const suppliers = await SupplierRepository.findWithoutPagination!({});
  const orderedPurchaseOrders = purchaseOrders.sort((a, b) =>
    a.reference.localeCompare(b.reference),
  );

  return (
    <Container maxWidth={"sm"} sx={{ mt: 1 }}>
      {purchaseOrders && (
        <>
          <TitleTypography>Atualizar pedidos</TitleTypography>

          <PurchaseOrderUpdatePage
            orders={orderedPurchaseOrders}
            suppliers={suppliers}
          />
        </>
      )}
    </Container>
  );
}
