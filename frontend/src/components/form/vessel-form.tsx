import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVesselSchema, type InsertOwner } from "../../shared/schema";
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IdCard, Save, X, FileText, Loader2 } from "lucide-react";
import { z } from "zod";
import { useEffect } from "react";

const vesselFormSchema = insertVesselSchema.extend({
  ownerFirstName: z.string().min(1, "Prénom du propriétaire requis"),
  ownerLastName: z.string().min(1, "Nom du propriétaire requis"),
  ownerPhone: z.string().optional(),
  ownerNationalId: z.string().optional(),
  ownerRegion: z.string().min(1, "Région du propriétaire requise"),
});

type VesselFormData = z.infer<typeof vesselFormSchema>;

// Constants moved outside component for better performance
const SENEGAL_REGIONS = [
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
] as const;

const WATERWAYS = [
  "Fleuve Sénégal",
  "Fleuve Gambie",
  "Océan Atlantique",
  "Lac de Guiers",
  "Delta du Sine-Saloum",
  "Rivière Casamance",
  "Lac de Retba",
] as const;

export default function VesselForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [previewRegistrationNumber, setPreviewRegistrationNumber] =
    useState<string>("");
  const [isDraftSaving, setIsDraftSaving] = useState(false);

  const form = useForm<VesselFormData>({
    resolver: zodResolver(vesselFormSchema),
    defaultValues: {
      vesselName: "",
      vesselType: "monoxyle",
      vesselCondition: "bon",
      primaryUse: "peche",
      constructionMaterial: "bois",
      region: "",
      waterway: "",
      ownerFirstName: "",
      ownerLastName: "",
      ownerPhone: "",
      ownerNationalId: "",
      ownerRegion: "",
    },
  });

  const createVesselMutation = useMutation({
    mutationFn: async (data: VesselFormData) => {
      try {
        // First, create or find owner
        const ownerData = {
          firstName: data.ownerFirstName,
          lastName: data.ownerLastName,
          phoneNumber: data.ownerPhone,
          nationalIdNumber: data.ownerNationalId,
          region: data.ownerRegion,
        };

        let owner;
        if (data.ownerNationalId) {
          // Try to find existing owner by national ID
          try {
            const existingOwners = await apiRequest(
              "GET",
              `/api/owners?search=${encodeURIComponent(data.ownerNationalId)}`
            );
            if (!existingOwners.ok) {
              throw new Error("Erreur lors de la recherche du propriétaire");
            }
            const owners = await existingOwners.json();
            owner = owners.find(
              (o: InsertOwner) => o.nationalIdNumber === data.ownerNationalId
            );
          } catch (error) {
            console.warn("Erreur lors de la recherche du propriétaire:", error);
            // Continue to create new owner
          }
        }

        if (!owner) {
          const ownerResponse = await apiRequest(
            "POST",
            "/api/owners",
            ownerData
          );
          if (!ownerResponse.ok) {
            throw new Error("Erreur lors de la création du propriétaire");
          }
          owner = await ownerResponse.json();
        }

        // Create vessel
        const vesselData = {
          ...data,
          ownerId: owner.id,
          // Convert string numbers to actual numbers
          length: data.length ? parseFloat(data.length.toString()) : undefined,
          width: data.width ? parseFloat(data.width.toString()) : undefined,
          height: data.height ? parseFloat(data.height.toString()) : undefined,
          latitude: data.latitude
            ? parseFloat(data.latitude.toString())
            : undefined,
          longitude: data.longitude
            ? parseFloat(data.longitude.toString())
            : undefined,
        };

        const response = await apiRequest("POST", "/api/vessels", vesselData);
        if (!response.ok) {
          throw new Error("Erreur lors de la création de la pirogue");
        }
        return await response.json();
      } catch (error) {
        console.error("Erreur lors de l'enregistrement:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vessels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Succès",
        description: "Pirogue enregistrée avec succès!",
      });
      form.reset();
      setPreviewRegistrationNumber("");
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description:
          error.message || "Une erreur s'est produite lors de l'enregistrement",
        variant: "destructive",
      });
    },
  });

  // Preview registration number when region changes
  const generatePreviewMutation = useMutation({
    mutationFn: async (region: string) => {
      const response = await apiRequest(
        "POST",
        "/api/vessels/preview-registration",
        { region }
      );
      if (!response.ok) {
        throw new Error("Erreur lors de la génération du numéro");
      }
      return await response.json();
    },
    onSuccess: (data) => {
      setPreviewRegistrationNumber(data.registrationNumber);
    },
    onError: (error) => {
      console.error("Erreur lors de la génération du numéro:", error);
      // Don't show error to user as this is not critical
    },
  });

  const watchedRegion = form.watch("region");

  // Debounced effect to update preview when region changes
  useEffect(() => {
    if (watchedRegion) {
      const timeoutId = setTimeout(() => {
        generatePreviewMutation.mutate(watchedRegion);
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setPreviewRegistrationNumber("");
    }
  }, [watchedRegion]);

  const onSubmit = useCallback(
    (data: VesselFormData) => {
      createVesselMutation.mutate(data);
    },
    [createVesselMutation]
  );

  const handleReset = useCallback(() => {
    form.reset();
    setPreviewRegistrationNumber("");
  }, [form]);

  const handleSaveDraft = useCallback(async () => {
    setIsDraftSaving(true);
    try {
      const formData = form.getValues();
      // Save to localStorage or send to draft endpoint
      localStorage.setItem("vessel-form-draft", JSON.stringify(formData));
      toast({
        title: "Brouillon sauvegardé",
        description: "Vos données ont été sauvegardées localement",
      });
    } catch {
      toast({
        title: "Erreur",
        description: "Erreur lors de la sauvegarde du brouillon",
        variant: "destructive",
      });
    } finally {
      setIsDraftSaving(false);
    }
  }, [form, toast]);

  // Load draft on component mount
  useEffect(() => {
    try {
      const draft = localStorage.getItem("vessel-form-draft");
      if (draft) {
        const draftData = JSON.parse(draft);
        form.reset(draftData);
      }
    } catch (error) {
      console.error("Erreur lors du chargement du brouillon:", error);
    }
  }, [form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="vesselName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom de la Pirogue</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Fatou Bensouda" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vesselType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type de Pirogue</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="monoxyle">Pirogue Monoxyle</SelectItem>
                    <SelectItem value="assemblee">Pirogue Assemblée</SelectItem>
                    <SelectItem value="bateau">Bateau Moteur</SelectItem>
                    <SelectItem value="fibre">Pirogue en Fibre</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="length"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longueur (m)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="12.5"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : ""
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="width"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Largeur (m)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="2.8"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : ""
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="height"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hauteur (m)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="1.2"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : ""
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Material and Condition */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="constructionMaterial"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Matériau de Construction</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="bois">Bois</SelectItem>
                    <SelectItem value="fibre">Fibre de Verre</SelectItem>
                    <SelectItem value="metal">Métal</SelectItem>
                    <SelectItem value="plastique">Plastique</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vesselCondition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>État de la Pirogue</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="neuf">Neuf</SelectItem>
                    <SelectItem value="bon">Bon</SelectItem>
                    <SelectItem value="moyen">Moyen</SelectItem>
                    <SelectItem value="mauvais">Mauvais</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Usage and Location */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="primaryUse"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usage Principal</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="peche">Pêche</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="tourisme">Tourisme</SelectItem>
                    <SelectItem value="mixte">Usage Mixte</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="waterway"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Plan d'Eau</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le plan d'eau" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {WATERWAYS.map((waterway) => (
                      <SelectItem key={waterway} value={waterway}>
                        {waterway}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Location */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                    {SENEGAL_REGIONS.map((region) => (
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

          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude GPS</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="any"
                    placeholder="14.6928"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : ""
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude GPS</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="any"
                    placeholder="-17.4467"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : ""
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Owner Information */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Informations du Propriétaire
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="ownerFirstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom du Propriétaire</FormLabel>
                  <FormControl>
                    <Input placeholder="Amadou" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ownerLastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du Propriétaire</FormLabel>
                  <FormControl>
                    <Input placeholder="Diallo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ownerPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Téléphone</FormLabel>
                  <FormControl>
                    <Input placeholder="+221 77 123 45 67" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ownerNationalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Numéro d'Identité Nationale</FormLabel>
                  <FormControl>
                    <Input placeholder="1234567890123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ownerRegion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Région du Propriétaire</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner la région" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SENEGAL_REGIONS.map((region) => (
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

        {/* Registration Number Preview */}
        {previewRegistrationNumber && (
          <Card className="border-senegal-green bg-senegal-green bg-opacity-5">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <IdCard className="h-5 w-5 text-senegal-green" />
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Numéro d'Enregistrement Généré
                  </p>
                  <Badge className="bg-senegal-green text-white mt-1">
                    {previewRegistrationNumber}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-gray-200">
          <Button
            type="submit"
            className="bg-senegal-green hover:bg-green-600"
            disabled={createVesselMutation.isPending}
          >
            {createVesselMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Enregistrer la Pirogue
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={createVesselMutation.isPending}
          >
            <X className="h-4 w-4 mr-2" />
            Annuler
          </Button>

          <Button
            type="button"
            variant="outline"
            className="border-senegal-yellow text-senegal-yellow hover:bg-senegal-yellow hover:bg-opacity-10"
            onClick={handleSaveDraft}
            disabled={isDraftSaving}
          >
            {isDraftSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sauvegarde...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Sauvegarder Brouillon
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
