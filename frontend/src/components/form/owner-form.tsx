import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOwnerSchema, type InsertOwner } from "@/shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Save, X, Loader2 } from "lucide-react";

interface OwnerFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  initialData?: Partial<InsertOwner>;
}

export default function OwnerForm({
  onSuccess,
  onCancel,
  initialData,
}: OwnerFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertOwner>({
    resolver: zodResolver(insertOwnerSchema),
    defaultValues: {
      firstName: initialData?.firstName || "",
      lastName: initialData?.lastName || "",
      profession: initialData?.profession || "",
      phoneNumber: initialData?.phoneNumber || "",
      nationalIdNumber: initialData?.nationalIdNumber || "",
      village: initialData?.village || "",
      commune: initialData?.commune || "",
      department: initialData?.department || "",
      region: initialData?.region || "",
      birthDate: initialData?.birthDate || undefined,
    },
  });

  const createOwnerMutation = useMutation({
    mutationFn: async (data: InsertOwner) => {
      try {
        const response = await apiRequest("POST", "/api/owners", data);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message || `Erreur HTTP: ${response.status}`
          );
        }

        return await response.json();
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error("Une erreur inattendue s'est produite");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/owners"] });
      toast({
        title: "Succès",
        description: "Propriétaire enregistré avec succès!",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: Error) => {
      console.error("Erreur lors de l'enregistrement:", error);
      toast({
        title: "Erreur",
        description:
          error.message || "Une erreur est survenue lors de l'enregistrement",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertOwner) => {
    // Validation supplémentaire côté client
    if (!data.firstName?.trim() || !data.lastName?.trim()) {
      toast({
        title: "Erreur de validation",
        description: "Le prénom et le nom sont obligatoires",
        variant: "destructive",
      });
      return;
    }

    createOwnerMutation.mutate(data);
  };

  const handleCancel = () => {
    form.reset();
    onCancel?.();
  };

  const formatPhoneNumber = (value: string) => {
    // Format automatique du numéro de téléphone sénégalais
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.startsWith("221")) {
      const number = cleaned.substring(3);
      if (number.length <= 2) return `+221 ${number}`;
      if (number.length <= 4)
        return `+221 ${number.substring(0, 2)} ${number.substring(2)}`;
      if (number.length <= 7)
        return `+221 ${number.substring(0, 2)} ${number.substring(
          2,
          5
        )} ${number.substring(5)}`;
      return `+221 ${number.substring(0, 2)} ${number.substring(
        2,
        5
      )} ${number.substring(5, 7)} ${number.substring(7, 9)}`;
    }
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 5)
      return `${cleaned.substring(0, 2)} ${cleaned.substring(2)}`;
    if (cleaned.length <= 8)
      return `${cleaned.substring(0, 2)} ${cleaned.substring(
        2,
        5
      )} ${cleaned.substring(5)}`;
    return `${cleaned.substring(0, 2)} ${cleaned.substring(
      2,
      5
    )} ${cleaned.substring(5, 7)} ${cleaned.substring(7, 9)}`;
  };

  const senegalRegions = [
    "Dakar",
    "Thiès",
    "Saint-Louis",
    "Ziguinchor",
    "Diourbel",
    "Fatick",
    "Kaolack",
    "Kolda",
    "Louga",
    "Matam",
    "Tambacounda",
    "Kaffrine",
    "Kédougou",
    "Sédhiou",
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Informations personnelles */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">
            Informations personnelles
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Amadou"
                      {...field}
                      className="capitalize"
                      onChange={(e) => field.onChange(e.target.value.trim())}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Diallo"
                      {...field}
                      className="capitalize"
                      onChange={(e) => field.onChange(e.target.value.trim())}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date de Naissance</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      value={
                        field.value
                          ? new Date(field.value).toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? new Date(e.target.value) : undefined
                        )
                      }
                      max={new Date().toISOString().split("T")[0]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="profession"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Profession</FormLabel>
                  <FormControl>
                    <Input placeholder="Pêcheur" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Informations de contact */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">
            Informations de contact
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Numéro de Téléphone</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="+221 77 123 45 67"
                      {...field}
                      onChange={(e) => {
                        const formatted = formatPhoneNumber(e.target.value);
                        field.onChange(formatted);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nationalIdNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Numéro d'Identité Nationale</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="1234567890123"
                      {...field}
                      maxLength={13}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Informations d'adresse */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Adresse</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="village"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Village</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du village" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commune"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commune</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom de la commune" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Département</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du département" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Région</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner la région" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {senegalRegions.map((region) => (
                        <SelectItem key={region} value={region}>
                          {region}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Actions du formulaire */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-gray-200">
          <Button
            type="submit"
            className="bg-senegal-green hover:bg-green-600 disabled:opacity-50"
            disabled={createOwnerMutation.isPending}
          >
            {createOwnerMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Enregistrer le Propriétaire
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={createOwnerMutation.isPending}
          >
            <X className="h-4 w-4 mr-2" />
            Annuler
          </Button>
        </div>
      </form>
    </Form>
  );
}
