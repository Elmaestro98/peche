import MainLayout from "@/components/layout/main-layout";
import VesselForm from "@/components/form/vessel-form";
import { Anchor, FileText, Info } from "lucide-react";

export default function VesselRegistration() {
  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-6">
          {/* En-tête avec icône et breadcrumb */}
          <nav className="mb-6">
            <div className="flex items-center text-sm text-gray-500 mb-4">
              <span>Accueil</span>
              <span className="mx-2">/</span>
              <span>Enregistrement</span>
              <span className="mx-2">/</span>
              <span className="text-gray-900">Pirogue</span>
            </div>
          </nav>

          {/* Section d'en-tête améliorée */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Anchor className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Enregistrement d'une Pirogue
                </h1>
                <p className="text-gray-600 mt-1">
                  Saisir les informations complètes de la pirogue pour
                  l'enregistrement officiel
                </p>
              </div>
            </div>

            {/* Indicateur d'étapes */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Informations générales</span>
              </div>
              <div className="w-4 h-px bg-gray-300"></div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <span>Validation</span>
              </div>
              <div className="w-4 h-px bg-gray-300"></div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <span>Confirmation</span>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Formulaire principal */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <h3 className="font-semibold text-gray-900">
                      Formulaire d'enregistrement
                    </h3>
                  </div>
                </div>
                <div className="p-6">
                  <VesselForm />
                </div>
              </div>
            </div>

            {/* Sidebar d'information */}
            <div className="space-y-6">
              {/* Informations importantes */}
              <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-2">
                      Informations importantes
                    </h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>
                        • Tous les champs marqués d'un astérisque (*) sont
                        obligatoires
                      </li>
                      <li>
                        • L'enregistrement est gratuit pour les pêcheurs locaux
                      </li>
                      <li>• Le certificat sera disponible sous 48h</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Documents requis */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h4 className="font-semibold text-gray-900 mb-4">
                  Documents requis
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-700">
                      Pièce d'identité du propriétaire
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-700">
                      Certificat de construction (si applicable)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-700">Photos de la pirogue</span>
                  </div>
                </div>
              </div>

              {/* Support */}
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                <h4 className="font-semibold text-gray-900 mb-3">
                  Besoin d'aide ?
                </h4>
                <p className="text-sm text-gray-600 mb-4">
                  Notre équipe est là pour vous accompagner dans votre démarche
                  d'enregistrement.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="text-gray-700">
                    <span className="font-medium">Téléphone:</span> +221 XX XXX
                    XX XX
                  </div>
                  <div className="text-gray-700">
                    <span className="font-medium">Email:</span> support@peche.sn
                  </div>
                  <div className="text-gray-700">
                    <span className="font-medium">Horaires:</span> 8h - 17h
                    (Lun-Ven)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
