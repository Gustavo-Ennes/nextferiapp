"use client";

import { useState } from "react";
import { Box, Divider, Grid, Tab as MuiTab, Tabs } from "@mui/material";
import { LocalGasStation, Description } from "@mui/icons-material";
import { CardsGrid } from "./CardGrid";
import { TabForm } from "./TabForm";
import { useFuelingBatchForm } from "@/context/FuelingBatchFormContext";
import { clone } from "ramda";
import type { FuelingBatchTabProps } from "../../types";
import type {
  DepartmentDTO,
  FuelingBatchDTODepartment,
  FuelingBatchDTOInvoice,
  FuelingBatchDTOVehicle,
} from "@/dto";
import { TabPanel } from "./TabPanel";
import { FuelingBatchFormInvoices } from "./TabFormInvoices";
import { getInvoicesTotalFuels } from "../../utils";
import { useDialog } from "@/context/DialogContext";
import { getFuelInventory } from "@/lib/repository/fuelingBatch/utils";

export const Tab = ({
  fuelingBatchDepartment,
  onDataChangeAction,
  fuels,
  purchaseOrders,
  fuelingBatchInvoices,
}: FuelingBatchTabProps) => {
  const { openConfirmationDialog } = useDialog();
  const [innerTabValue, setInnerTabValue] = useState(
    `${(fuelingBatchDepartment?.department as DepartmentDTO)?._id}-${fuelingBatchDepartment.invoices.length > 0 ? "form" : "invoices"}`,
  );
  const {
    selectedCar,
    setSelectedCar,
    vehicleEquipInputRef,
    dateInputRef,
    vehicleForm,
    setVehicleForm,
  } = useFuelingBatchForm();

  const submitData = async (vehicle: FuelingBatchDTOVehicle) => {
    const isEditing = !!selectedCar;
    const modifiedDepartment: FuelingBatchDTODepartment = clone(
      fuelingBatchDepartment,
    );
    const vehiclesExceptVehicleToEdit =
      fuelingBatchDepartment?.vehicles?.filter(
        (otherVehicle) => otherVehicle.prefix !== selectedCar?.prefix,
      ) ?? [];

    // I delete one vehicle's fuelings
    if (isEditing && vehicle?.fuelings?.length === 0) {
      modifiedDepartment.vehicles = vehiclesExceptVehicleToEdit;
      // vehicle has fuelings
    } else if (isEditing) {
      modifiedDepartment.vehicles = [...vehiclesExceptVehicleToEdit, vehicle];
      // creating a vehicle
    } else {
      modifiedDepartment.vehicles = [
        ...(fuelingBatchDepartment?.vehicles ?? []),
        vehicle,
      ];
    }

    onDataChangeAction({
      modifiedDepartment,
      remove: modifiedDepartment.vehicles.length === 0,
    }).then(() => vehicleEquipInputRef?.current?.focus());
  };

  const removeCar = (prefixToDelete: number) => {
    onDataChangeAction({
      modifiedDepartment: {
        ...fuelingBatchDepartment,
        vehicles:
          fuelingBatchDepartment?.vehicles?.filter(
            ({ prefix }) => prefix !== prefixToDelete,
          ) ?? [],
      },
      remove: fuelingBatchDepartment.vehicles.length === 0,
    }).then(() => vehicleEquipInputRef?.current?.focus());
  };

  const editCar = (vehicle: FuelingBatchDTOVehicle) => {
    setSelectedCar(selectedCar?.prefix === vehicle.prefix ? null : vehicle);
    dateInputRef?.current?.focus();
  };

  const onAddInvoice = (invoice: FuelingBatchDTOInvoice) => {
    onDataChangeAction({
      modifiedDepartment: {
        ...fuelingBatchDepartment,
        invoices: [...(fuelingBatchDepartment?.invoices ?? []), invoice],
      },
      remove: false,
    });

    if (invoice.items?.[0]?.fuel) {
      const fuel = fuels.find((f) => f._id === invoice.items?.[0]?.fuel) ?? "";

      setVehicleForm({ ...vehicleForm, fuel });
      setInnerTabValue(
        `${(fuelingBatchDepartment?.department as DepartmentDTO)?._id}-form`,
      );
    }
  };

  const onRemoveInvoice = (invoiceNumber: number) => {
    const newInvoices = fuelingBatchDepartment.invoices.filter(
      (i) => i.number !== invoiceNumber,
    );

    const fuelInventory = getFuelInventory({
      departmentTotalFuels: fuelingBatchDepartment.totals.totalFuels,
      invoiceTotalFuels: getInvoicesTotalFuels(newInvoices, fuels),
    });

    const fuelMessages = Object.entries(fuelInventory.messages ?? {}).map(
      (e) => e[1],
    );

    if (fuelMessages.length > 0) {
      const description = `Fique atento: ${fuelMessages.join(", ")}. `;

      openConfirmationDialog({
        onConfirmAction: () =>
          onDataChangeAction({
            modifiedDepartment: {
              ...fuelingBatchDepartment,
              invoices: newInvoices,
            },
            remove: false,
          }),
        title: `Tem certeza sobre excluir a nota ${invoiceNumber}?`,
        confirmLabel: "Tenho certeza",
        cancelLabel: "Voltar",
        description,
        role: "alertDialog",
      });
    }

    if (newInvoices.length > 0) {
      onDataChangeAction({
        modifiedDepartment: {
          ...fuelingBatchDepartment,
          invoices: newInvoices,
        },
        remove: false,
      });
    } else {
      openConfirmationDialog({
        onConfirmAction: () => {},
        title: `Não é possível excluir a nota ${invoiceNumber}.`,
        confirmLabel: "Ok",
        cancelLabel: "Voltar",
        description:
          "Não é possível excluir a nota fiscal, pois ela é a única nota fiscal do departamento. Para excluir esta nota, primeiro adicione outra nota fiscal.",
        role: "alertDialog",
      });
    }
  };

  const innerTabs = [
    { label: "Formulário", name: "form" },
    { label: "Notas fiscais", name: "invoices" },
  ];

  return (
    fuelingBatchDepartment && (
      <Grid container alignItems="flex-start" spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Tabs
            value={innerTabValue || false}
            onChange={(_, innerTabValue: string) => {
              return setInnerTabValue(innerTabValue);
            }}
            variant="scrollable"
            scrollButtons="auto"
          >
            {innerTabs.map((innerTab) => {
              const shouldDisableForm =
                innerTab.name === innerTabs[0].name &&
                fuelingBatchDepartment.invoices.length === 0;
              return (
                <MuiTab
                  key={`${(fuelingBatchDepartment?.department as DepartmentDTO)._id}-${innerTab.name}-tab`}
                  value={`${(fuelingBatchDepartment?.department as DepartmentDTO)._id}-${innerTab.name}`}
                  label={innerTab.label}
                  sx={{ fontSize: 12, zIndex: 1 }}
                  disabled={shouldDisableForm}
                  icon={
                    innerTab.name === innerTabs[0].name ? (
                      <LocalGasStation />
                    ) : (
                      <Description />
                    )
                  }
                  iconPosition="end"
                />
              );
            })}
          </Tabs>
        </Grid>
        <Grid size={{ xs: 12 }} pt={0}>
          {innerTabs.map((innerTab) => (
            <TabPanel
              key={`${(fuelingBatchDepartment?.department as DepartmentDTO)._id}-${innerTab.name}-content`}
              value={innerTabValue}
              index={`${(fuelingBatchDepartment?.department as DepartmentDTO)._id}-${innerTab.name}`}
            >
              {innerTab.name === innerTabs[0].name ? (
                <Box>
                  <TabForm
                    onSubmitAction={submitData}
                    fuelingBatchDepartment={fuelingBatchDepartment}
                    fuels={fuels}
                  />
                  <Divider sx={{ my: 2 }} />
                  <CardsGrid
                    fuelingBatchDepartment={fuelingBatchDepartment}
                    onRemoveAction={removeCar}
                    onEditAction={editCar}
                  />
                </Box>
              ) : (
                <Box>
                  <FuelingBatchFormInvoices
                    fuelingBatchDepartment={fuelingBatchDepartment}
                    fuelingBatchInvoices={fuelingBatchInvoices}
                    purchaseOrders={purchaseOrders}
                    onAddInvoiceAction={(invoice) => onAddInvoice(invoice)}
                    onRemoveInvoiceAction={(number) => onRemoveInvoice(number)}
                    fuels={fuels}
                  />
                </Box>
              )}
            </TabPanel>
          ))}
        </Grid>
      </Grid>
    )
  );
};
