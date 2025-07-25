import { useState } from "react";
import { Button } from "@/components/ui/button";

// Define user type
type User = {
  username: string;
} | null;
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Ship,
  Users,
  MapPin,
  BarChart3,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function AuthPage() {
  const [user, setUser] = useState<User>(null);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    email: "",
    role: "agent" as "agent" | "admin" | "supervisor",
    assignedRegion: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Redirect if already logged in
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900">
            Connexion réussie!
          </h2>
          <p className="text-gray-600">Redirection en cours...</p>
        </div>
      </div>
    );
  }

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (loginData.username === "demo" && loginData.password === "demo") {
        setUser({ username: loginData.username });
        setSuccess("Connexion réussie!");
      } else {
        setError("Nom d'utilisateur ou mot de passe incorrect");
      }
    } catch {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");

    // Validation
    if (registerData.password !== registerData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (registerData.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }

    if (!registerData.assignedRegion) {
      setError("Veuillez sélectionner une région");
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setSuccess("Inscription réussie! Vous pouvez maintenant vous connecter.");

      // Reset form
      setRegisterData({
        username: "",
        password: "",
        confirmPassword: "",
        firstName: "",
        lastName: "",
        email: "",
        role: "agent",
        assignedRegion: "",
      });
    } catch {
      setError("Erreur lors de l'inscription. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const handlePasswordChange = (password: string) => {
    setRegisterData({ ...registerData, password });
    setPasswordStrength(calculatePasswordStrength(password));
  };

  const getPasswordStrengthColor = (strength: number) => {
    if (strength <= 2) return "bg-red-500";
    if (strength <= 3) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getPasswordStrengthText = (strength: number) => {
    if (strength <= 2) return "Faible";
    if (strength <= 3) return "Moyen";
    return "Fort";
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
    <div className="min-h-screen flex">
      {/* Left side - Authentication Forms */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-600 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Ship className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              Système de Recensement des Pirogues
            </h1>
            <p className="text-gray-600 mt-2">République du Sénégal</p>
          </div>

          {error && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {success}
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Connexion</TabsTrigger>
              <TabsTrigger value="register">Inscription</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle>Connexion</CardTitle>
                  <CardDescription>
                    Connectez-vous à votre compte d'agent
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="login-username">Nom d'utilisateur</Label>
                      <Input
                        id="login-username"
                        type="text"
                        value={loginData.username}
                        onChange={(e) =>
                          setLoginData({
                            ...loginData,
                            username: e.target.value,
                          })
                        }
                        required
                        className="mt-1"
                        placeholder="Entrez votre nom d'utilisateur"
                      />
                    </div>
                    <div>
                      <Label htmlFor="login-password">Mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showPassword ? "text" : "password"}
                          value={loginData.password}
                          onChange={(e) =>
                            setLoginData({
                              ...loginData,
                              password: e.target.value,
                            })
                          }
                          required
                          className="mt-1 pr-10"
                          placeholder="Entrez votre mot de passe"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                      <strong>Compte de démonstration:</strong>
                      <br />
                      Nom d'utilisateur:{" "}
                      <code className="bg-white px-1 rounded">demo</code>
                      <br />
                      Mot de passe:{" "}
                      <code className="bg-white px-1 rounded">demo</code>
                    </div>
                    <Button
                      onClick={handleLogin}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={isLoading}
                    >
                      {isLoading ? "Connexion..." : "Se connecter"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card>
                <CardHeader>
                  <CardTitle>Inscription</CardTitle>
                  <CardDescription>
                    Créer un nouveau compte d'agent
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">Prénom *</Label>
                        <Input
                          id="firstName"
                          type="text"
                          value={registerData.firstName}
                          onChange={(e) =>
                            setRegisterData({
                              ...registerData,
                              firstName: e.target.value,
                            })
                          }
                          required
                          className="mt-1"
                          placeholder="Votre prénom"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Nom *</Label>
                        <Input
                          id="lastName"
                          type="text"
                          value={registerData.lastName}
                          onChange={(e) =>
                            setRegisterData({
                              ...registerData,
                              lastName: e.target.value,
                            })
                          }
                          required
                          className="mt-1"
                          placeholder="Votre nom"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="username">Nom d'utilisateur *</Label>
                      <Input
                        id="username"
                        type="text"
                        value={registerData.username}
                        onChange={(e) =>
                          setRegisterData({
                            ...registerData,
                            username: e.target.value,
                          })
                        }
                        required
                        className="mt-1"
                        placeholder="Choisissez un nom d'utilisateur"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={registerData.email}
                        onChange={(e) =>
                          setRegisterData({
                            ...registerData,
                            email: e.target.value,
                          })
                        }
                        required
                        className="mt-1"
                        placeholder="votre.email@example.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Mot de passe *</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={registerData.password}
                          onChange={(e) => handlePasswordChange(e.target.value)}
                          required
                          className="mt-1 pr-10"
                          placeholder="Minimum 8 caractères"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                      {registerData.password && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Force du mot de passe:</span>
                            <span
                              className={`font-medium ${
                                passwordStrength <= 2
                                  ? "text-red-600"
                                  : passwordStrength <= 3
                                  ? "text-yellow-600"
                                  : "text-green-600"
                              }`}
                            >
                              {getPasswordStrengthText(passwordStrength)}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor(
                                passwordStrength
                              )}`}
                              style={{
                                width: `${(passwordStrength / 5) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">
                        Confirmer le mot de passe *
                      </Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={registerData.confirmPassword}
                          onChange={(e) =>
                            setRegisterData({
                              ...registerData,
                              confirmPassword: e.target.value,
                            })
                          }
                          required
                          className="mt-1 pr-10"
                          placeholder="Répétez votre mot de passe"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                      {registerData.confirmPassword &&
                        registerData.password !==
                          registerData.confirmPassword && (
                          <p className="text-red-600 text-sm mt-1">
                            Les mots de passe ne correspondent pas
                          </p>
                        )}
                    </div>
                    <div>
                      <Label htmlFor="role">Rôle *</Label>
                      <Select
                        value={registerData.role}
                        onValueChange={(
                          value: "admin" | "agent" | "supervisor"
                        ) => setRegisterData({ ...registerData, role: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="agent">Agent Local</SelectItem>
                          <SelectItem value="supervisor">
                            Superviseur
                          </SelectItem>
                          <SelectItem value="admin">Administrateur</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="assignedRegion">Région Assignée *</Label>
                      <Select
                        value={registerData.assignedRegion}
                        onValueChange={(value) =>
                          setRegisterData({
                            ...registerData,
                            assignedRegion: value,
                          })
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Sélectionner une région" />
                        </SelectTrigger>
                        <SelectContent>
                          {senegalRegions.map((region) => (
                            <SelectItem key={region} value={region}>
                              {region}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={handleRegister}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={
                        isLoading ||
                        registerData.password !==
                          registerData.confirmPassword ||
                        !registerData.assignedRegion
                      }
                    >
                      {isLoading ? "Inscription..." : "S'inscrire"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Right side - Hero Section */}
      <div className="flex-1 bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center p-8">
        <div className="text-white text-center max-w-lg">
          <h2 className="text-4xl font-bold mb-6">
            Recensement des Pirogues du Sénégal
          </h2>
          <p className="text-xl mb-8 text-green-100">
            Système moderne de gestion et de recensement des embarcations
            traditionnelles dans les eaux intérieures du Sénégal
          </p>

          <div className="grid grid-cols-2 gap-6 text-center">
            <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm hover:bg-opacity-20 transition-all duration-300">
              <Ship className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-semibold">Enregistrement</h3>
              <p className="text-sm text-green-100">Pirogues et embarcations</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm hover:bg-opacity-20 transition-all duration-300">
              <Users className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-semibold">Propriétaires</h3>
              <p className="text-sm text-green-100">Gestion complète</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm hover:bg-opacity-20 transition-all duration-300">
              <MapPin className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-semibold">Géolocalisation</h3>
              <p className="text-sm text-green-100">Cartographie interactive</p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm hover:bg-opacity-20 transition-all duration-300">
              <BarChart3 className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-semibold">Statistiques</h3>
              <p className="text-sm text-green-100">Tableaux de bord</p>
            </div>
          </div>

          <div className="mt-8 p-4 bg-white bg-opacity-10 rounded-lg backdrop-blur-sm">
            <p className="text-sm text-green-100">
              "Moderniser la gestion des ressources halieutiques pour un
              développement durable"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
