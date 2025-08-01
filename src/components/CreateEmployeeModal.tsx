import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Lock, Shield, Eye, EyeOff } from "lucide-react";
import { useApiContext } from "@/contexts/ApiIntegrationContext";
import { useToast } from "@/hooks/use-toast";

interface CreateEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEmployeeCreated?: () => void; // Callback to refresh employees list
}

interface CreateEmployeeData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  permissions: string[];
}

interface Permission {
  id: string;
  label: string;
  description: string;
  value: string;
}

const AVAILABLE_PERMISSIONS: Permission[] = [
  {
    id: "manage_users",
    label: "User Verification",
    description: "Facial recognition management",
    value: "manage_users"
  },
  {
    id: "manage_events",
    label: "Event Management", 
    description: "Manage events and tickets",
    value: "manage_events"
  },
  {
    id: "manage_organizers",
    label: "Organisers",
    description: "Manage event organisers",
    value: "manage_organizers"
  },
  {
    id: "manage_feedback",
    label: "Feedback",
    description: "User feedback management", 
    value: "manage_feedback"
  },
  {
    id: "view_analytics",
    label: "Analytics",
    description: "Business insights and reports",
    value: "view_analytics"
  }
];

const CreateEmployeeModal = ({ isOpen, onClose, onEmployeeCreated }: CreateEmployeeModalProps) => {
  const api = useApiContext();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    permissions: [] as string[]
  });

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    permissions: ""
  });

  const validateForm = () => {
    const newErrors = {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      permissions: ""
    };

    // Validate full name
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Validate password
    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    // Validate phone
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    // Validate permissions
    if (formData.permissions.length === 0) {
      newErrors.permissions = "Please select at least one permission";
    }

    setErrors(newErrors);
    return Object.values(newErrors).every(error => error === "");
  };

  const handlePermissionChange = (permissionValue: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked 
        ? [...prev.permissions, permissionValue]
        : prev.permissions.filter(p => p !== permissionValue)
    }));
    
    // Clear permission error when user selects a permission
    if (checked && errors.permissions) {
      setErrors(prev => ({ ...prev, permissions: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      console.log("Creating employee:", formData);

      // Use the API context instead of direct fetch
      await api.createEmployee({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        permissions: formData.permissions
      });
      
      toast({
        title: "Success",
        description: "Employee created successfully",
      });

      // Reset form
      setFormData({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        permissions: []
      });

      setErrors({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        permissions: ""
      });

      // Callback to refresh employees list
      if (onEmployeeCreated) {
        onEmployeeCreated();
      }

      onClose();
    } catch (error) {
      console.error('Failed to create employee:', error);
      
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = error.message as string;
      }
      
      toast({
        title: "Error Creating Employee",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      fullName: "",
      email: "",
      password: "",
      phone: "",
      permissions: []
    });
    setErrors({
      fullName: "",
      email: "",
      password: "",
      phone: "",
      permissions: ""
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-red-500">
            � PASSWORD TEST MODAL �
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            This is a simplified test to ensure password field works
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 bg-yellow-100 border-4 border-yellow-500 rounded">
          <h2 className="text-xl font-bold mb-4 text-center">PASSWORD FIELD TEST</h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="test-password" className="text-lg font-bold">
                Enter Password:
              </Label>
              <Input
                id="test-password"
                type={showPassword ? "text" : "password"}
                placeholder="Type your password here..."
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="text-lg border-2 border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
              >
                {showPassword ? "Hide" : "Show"} Password
              </button>
            </div>
            
            <div className="text-center">
              <p className="font-bold">Current password value: "{formData.password}"</p>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={handleClose} variant="outline" className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleClose} className="flex-1">
                Save
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEmployeeModal;
