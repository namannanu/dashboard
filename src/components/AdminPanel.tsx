import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Shield, 
  Mail, 
  Calendar, 
  Settings, 
  Plus, 
  Users, 
  Trash2,
  Eye,
  Camera,
  BarChart3,
  Briefcase,
  MessageSquare,
  UserCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'Employee';
  permissions: string[];
  createdAt: string;
  avatar?: string;
}

const availablePermissions = [
  { id: 'users', label: 'User Management', icon: Users, description: 'Manage users and verification' },
  { id: 'events', label: 'Event Management', icon: Calendar, description: 'Manage events and tickets' },
  { id: 'organizers', label: 'Organizers', icon: Briefcase, description: 'Manage event organizers' },
  { id: 'registrations', label: 'Registrations', icon: UserCheck, description: 'Manage event registrations' },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, description: 'User feedback management' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Business insights and reports' },
];

const AdminProfile = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || '');
  const [editedEmail, setEditedEmail] = useState(user?.email || '');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showCreateEmployee, setShowCreateEmployee] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  // New employee form state
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    password: '',
    permissions: [] as string[]
  });

  useEffect(() => {
    // Load employees from database
    fetchEmployeesFromDatabase();
    
    // Check if admin user is logged in but adminToken is missing
    const authToken = localStorage.getItem('authToken');
    const adminToken = localStorage.getItem('adminToken');
    const savedUser = localStorage.getItem('admin_user');
    
    if (authToken && !adminToken && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (user.role === 'Admin') {
          // Set adminToken for backward compatibility
          localStorage.setItem('adminToken', authToken);
          console.log('Set adminToken for admin user');
        }
      } catch (error) {
        console.warn('Error parsing saved user:', error);
      }
    }
  }, []);

  const fetchEmployeesFromDatabase = async () => {
    try {
      console.log('Fetching employees from database...');
      
      // Debug: Check what tokens we have
      const adminToken = localStorage.getItem('adminToken');
      const authToken = localStorage.getItem('authToken');
      const token = localStorage.getItem('token');
      
      console.log('Available tokens:', {
        adminToken: adminToken ? 'Present' : 'Missing',
        authToken: authToken ? 'Present' : 'Missing', 
        token: token ? 'Present' : 'Missing'
      });
      
      // Try different token options
      const tokenToUse = adminToken || authToken || token;
      
      if (!tokenToUse) {
        console.warn('No authentication token found! Skipping API call.');
        // Fallback to localStorage
        const savedEmployees = localStorage.getItem('employees');
        if (savedEmployees) {
          try {
            setEmployees(JSON.parse(savedEmployees));
            console.log('Loaded employees from localStorage (no token)');
          } catch (error) {
            console.error('Error loading employees from localStorage:', error);
          }
        }
        return;
      }
      
      const response = await fetch('http://localhost:3000/api/admin/employees', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenToUse}`
        }
      });

      console.log('Employee fetch response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Employees data received:', data);
        
        if (data.status === 'success' && data.data.employees) {
          // Transform backend data to match frontend interface
          const transformedEmployees = data.data.employees.map((emp: any) => ({
            id: emp._id,
            userId: emp.userId || emp._id, // Include userId
            name: emp.name || emp.fullName, // Handle both field names
            email: emp.email,
            role: 'Employee' as const,
            permissions: emp.permissions || [],
            createdAt: emp.createdAt
          }));
          setEmployees(transformedEmployees);
          console.log('Database employees loaded successfully:', transformedEmployees);
        }
      } else {
        console.error('Failed to fetch employees:', response.status);
        if (response.status === 401) {
          console.error('Authentication failed - token may be invalid or expired');
        }
        // Fallback to localStorage if API fails
        const savedEmployees = localStorage.getItem('employees');
        if (savedEmployees) {
          try {
            setEmployees(JSON.parse(savedEmployees));
            console.log('Loaded employees from localStorage as fallback');
          } catch (error) {
            console.error('Error loading employees from localStorage:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching employees from database:', error);
      // Fallback to localStorage
      const savedEmployees = localStorage.getItem('employees');
      if (savedEmployees) {
        try {
          setEmployees(JSON.parse(savedEmployees));
          console.log('Loaded employees from localStorage due to error');
        } catch (storageError) {
          console.error('Error loading employees from localStorage:', storageError);
        }
      }
    }
  };

  const saveEmployees = (updatedEmployees: Employee[]) => {
    setEmployees(updatedEmployees);
    localStorage.setItem('employees', JSON.stringify(updatedEmployees));
  };

  const handleSaveProfile = () => {
    toast({
      title: "Profile Updated",
      description: "Your profile has been successfully updated.",
    });
    setIsEditing(false);
  };

  const handleCreateEmployee = async () => {
    if (!newEmployee.name || !newEmployee.email || !newEmployee.password) {
      toast({
        title: "Error",
        description: "Please fill in all required fields including password.",
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('Creating employee with data:', {
        fullName: newEmployee.name,
        email: newEmployee.email,
        password: newEmployee.password,
        permissions: newEmployee.permissions
      });
      
      console.log('Available permissions in array:', availablePermissions.map(p => p.id));
      console.log('Selected permissions being sent:', newEmployee.permissions);

      // Debug: Check what tokens we have
      const adminToken = localStorage.getItem('adminToken');
      const authToken = localStorage.getItem('authToken');
      const token = localStorage.getItem('token');
      
      console.log('Available tokens for create:', {
        adminToken: adminToken ? 'Present' : 'Missing',
        authToken: authToken ? 'Present' : 'Missing', 
        token: token ? 'Present' : 'Missing'
      });
      
      // Try different token options
      const tokenToUse = adminToken || authToken || token;
      
      if (!tokenToUse) {
        console.warn('No authentication token found! Cannot create employee via API.');
        toast({
          title: "Authentication Error",
          description: "No valid authentication token found. Please log in again.",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('http://localhost:3000/api/admin/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenToUse}`
        },
        body: JSON.stringify({
          fullName: newEmployee.name,
          email: newEmployee.email,
          password: newEmployee.password,
          permissions: newEmployee.permissions
        })
      });

      console.log('Create employee response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Employee created successfully:', data);

        toast({
          title: "Employee Created",
          description: `${newEmployee.name} has been added to the database successfully.`,
        });

        // Refresh the employees list from database
        await fetchEmployeesFromDatabase();

        // Reset form
        setNewEmployee({ name: '', email: '', password: '', permissions: [] });
        setShowCreateEmployee(false);
      } else {
        let errorData;
        try {
          errorData = await response.json();
        } catch (parseError) {
          console.error('Failed to parse error response as JSON:', parseError);
          errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
        }
        
        console.error('Failed to create employee:', errorData);
        console.error('Full error details:', JSON.stringify(errorData, null, 2));
        
        if (response.status === 401) {
          console.error('Authentication failed - checking what tokens are available:');
          console.log('adminToken:', localStorage.getItem('adminToken'));
          console.log('authToken:', localStorage.getItem('authToken'));
          console.log('token:', localStorage.getItem('token'));
          console.log('All localStorage keys:', Object.keys(localStorage));
          
          toast({
            title: "Authentication Error",
            description: "Invalid or expired authentication token. Please log in again.",
            variant: "destructive"
          });
        } else if (response.status === 400) {
          console.error('Bad Request - Data validation failed:');
          console.error('Error details:', errorData.data || errorData.message || errorData);
          
          toast({
            title: "Validation Error",
            description: errorData.message || errorData.data?.message || "Invalid data provided. Check console for details.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Error",
            description: errorData.message || "Failed to create employee in database.",
            variant: "destructive"
          });
        }
      }
    } catch (error) {
      console.error('Error creating employee:', error);
      toast({
        title: "Error",
        description: "Network error. Could not connect to database.",
        variant: "destructive"
      });
      
      // Fallback to localStorage if API fails
      const employee: Employee = {
        id: Date.now().toString(),
        name: newEmployee.name,
        email: newEmployee.email,
        role: 'Employee',
        permissions: newEmployee.permissions,
        createdAt: new Date().toISOString(),
      };

      const updatedEmployees = [...employees, employee];
      saveEmployees(updatedEmployees);

      toast({
        title: "Employee Created (Local)",
        description: `${newEmployee.name} has been added locally (database unavailable).`,
      });

      // Reset form
      setNewEmployee({ name: '', email: '', password: '', permissions: [] });
      setShowCreateEmployee(false);
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      console.log('Deleting employee...', { employeeId });
      
      // Get the admin token
      const token = localStorage.getItem('authToken');
      if (!token) {
        toast({
          title: "Error",
          description: "No authentication token found. Please login again.",
          variant: "destructive"
        });
        return;
      }

      // Call the backend API to delete employee
      const response = await fetch(`http://localhost:3000/api/admin/employees/${employeeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Delete employee response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('Employee deletion successful:', result);
        
        // Refresh the employee list from the database to ensure sync
        await fetchEmployeesFromDatabase();
        
        toast({
          title: "Employee Deleted",
          description: "Employee has been removed successfully.",
        });
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Employee deletion failed:', errorData);
        toast({
          title: "Deletion Failed",
          description: errorData.message || "Failed to delete employee.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast({
        title: "Error",
        description: "An error occurred while deleting the employee.",
        variant: "destructive"
      });
    }
  };

  const handleUpdateEmployeePermissions = async (employeeId: string, permissions: string[]) => {
    try {
      console.log('Updating employee permissions...', { employeeId, permissions });
      
      // Get the admin token
      const token = localStorage.getItem('authToken');
      if (!token) {
        toast({
          title: "Error",
          description: "No authentication token found. Please login again.",
          variant: "destructive"
        });
        return;
      }

      // Call the backend API to update permissions
      const response = await fetch('http://localhost:3000/api/admin/employees/permissions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: employeeId,
          permissions: permissions
        })
      });

      console.log('Permission update response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('Permission update successful:', result);
        
        // Update local state only after successful API call
        const updatedEmployees = employees.map(emp => 
          emp.id === employeeId ? { ...emp, permissions } : emp
        );
        saveEmployees(updatedEmployees);
        
        toast({
          title: "Permissions Updated",
          description: "Employee permissions have been updated successfully.",
        });
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Permission update failed:', errorData);
        toast({
          title: "Update Failed",
          description: errorData.message || "Failed to update employee permissions.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error updating employee permissions:', error);
      toast({
        title: "Error",
        description: "An error occurred while updating permissions.",
        variant: "destructive"
      });
    }
  };

  const handlePermissionToggle = (permissionId: string, isForNewEmployee = false) => {
    if (isForNewEmployee) {
      setNewEmployee(prev => ({
        ...prev,
        permissions: prev.permissions.includes(permissionId)
          ? prev.permissions.filter(p => p !== permissionId)
          : [...prev.permissions, permissionId]
      }));
    } else if (selectedEmployee) {
      const updatedPermissions = selectedEmployee.permissions.includes(permissionId)
        ? selectedEmployee.permissions.filter(p => p !== permissionId)
        : [...selectedEmployee.permissions, permissionId];
      
      setSelectedEmployee({ ...selectedEmployee, permissions: updatedPermissions });
      handleUpdateEmployeePermissions(selectedEmployee.id, updatedPermissions);
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };

  if (!user) return null;

  return (
    <div className="container mx-auto p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Admin Profile</h1>
          <p className="text-muted-foreground">Manage your profile and employee access</p>
        </div>
        <Badge variant="outline" className="gradient-success text-white border-none px-4 py-2">
          <Shield className="h-4 w-4 mr-2" />
          Administrator
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>My Profile</span>
          </TabsTrigger>
          <TabsTrigger value="employees" className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Employee Management</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Profile Information</span>
              </CardTitle>
              <CardDescription>Manage your admin account details and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg">
                <div className="relative">
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name}
                      className="h-20 w-20 rounded-full object-cover border-4 border-background shadow-lg"
                    />
                  ) : (
                    <div className="h-20 w-20 bg-gradient-to-r from-primary to-primary/70 rounded-full flex items-center justify-center">
                      <User className="h-10 w-10 text-primary-foreground" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-success rounded-full border-4 border-background flex items-center justify-center">
                    <Shield className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{user.name}</h3>
                  <Badge variant="secondary" className="mt-1">
                    {user.role}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">
                    Last login: {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Profile Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={isEditing ? editedName : user.name}
                      onChange={(e) => setEditedName(e.target.value)}
                      disabled={!isEditing}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      value={isEditing ? editedEmail : user.email}
                      onChange={(e) => setEditedEmail(e.target.value)}
                      disabled={!isEditing}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={user.role}
                      disabled
                      className="pl-10 bg-muted/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Account Status</Label>
                  <div className="relative">
                    <UserCheck className="absolute left-3 top-3 h-4 w-4 text-success" />
                    <Input
                      value="Active"
                      disabled
                      className="pl-10 bg-muted/50"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between pt-4 border-t">
                <div className="space-x-2">
                  {isEditing ? (
                    <>
                      <Button onClick={handleSaveProfile} className="hover-scale">
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button 
                        onClick={() => setIsEditing(false)} 
                        variant="outline"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setIsEditing(true)} variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>
                
                <Button 
                  onClick={handleLogout} 
                  variant="destructive"
                  className="hover-scale"
                >
                  Logout
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employees" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Employee Management</h2>
              <p className="text-muted-foreground">Create and manage employee accounts with custom permissions</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                onClick={fetchEmployeesFromDatabase} 
                variant="outline" 
                className="hover-scale"
              >
                <Eye className="h-4 w-4 mr-2" />
                Refresh Database
              </Button>
              <Button onClick={() => setShowCreateEmployee(true)} className="hover-scale">
                <Plus className="h-4 w-4 mr-2" />
                Create Employee
              </Button>
            </div>
          </div>

          <div className="grid gap-6">
            {employees.map((employee) => (
              <Card key={employee.id} className="glass">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{employee.name}</h3>
                        <p className="text-muted-foreground">{employee.email}</p>
                        <Badge variant="outline" className="mt-1">
                          {employee.role}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedEmployee(employee)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Manage Permissions
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteEmployee(employee.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div>
                    <h4 className="font-medium mb-2">Current Permissions:</h4>
                    <div className="flex flex-wrap gap-2">
                      {employee.permissions.length > 0 ? (
                        employee.permissions.map((permission) => {
                          const permissionData = availablePermissions.find(p => p.id === permission);
                          return (
                            <Badge key={permission} variant="secondary">
                              {permissionData?.icon && <permissionData.icon className="h-3 w-3 mr-1" />}
                              {permissionData?.label || permission}
                            </Badge>
                          );
                        })
                      ) : (
                        <span className="text-muted-foreground text-sm">No permissions assigned</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {employees.length === 0 && (
              <Card className="glass">
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Employees Yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first employee account to get started.</p>
                  <Button onClick={() => setShowCreateEmployee(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Employee
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Employee Dialog */}
      <Dialog open={showCreateEmployee} onOpenChange={setShowCreateEmployee}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Employee</DialogTitle>
            <DialogDescription>
              Add a new employee and assign specific permissions for different sections.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emp-name">Full Name *</Label>
                <Input
                  id="emp-name"
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter employee name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emp-email">Email Address *</Label>
                <Input
                  id="emp-email"
                  type="email"
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter email address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emp-password">Password *</Label>
                <Input
                  id="emp-password"
                  type="password"
                  value={newEmployee.password}
                  onChange={(e) => setNewEmployee(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Assign Permissions</Label>
              <p className="text-sm text-muted-foreground">
                Select which sections this employee can access:
              </p>
              <div className="grid gap-3">
                {availablePermissions.map((permission) => (
                  <div key={permission.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50">
                    <Checkbox
                      id={permission.id}
                      checked={newEmployee.permissions.includes(permission.id)}
                      onCheckedChange={() => handlePermissionToggle(permission.id, true)}
                    />
                    <div className="flex items-center space-x-2 flex-1">
                      <permission.icon className="h-4 w-4 text-primary" />
                      <div>
                        <Label htmlFor={permission.id} className="font-medium cursor-pointer">
                          {permission.label}
                        </Label>
                        <p className="text-xs text-muted-foreground">{permission.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowCreateEmployee(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateEmployee} className="hover-scale">
                <Plus className="h-4 w-4 mr-2" />
                Create Employee
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Permissions Dialog */}
      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Manage Permissions - {selectedEmployee?.name}</DialogTitle>
            <DialogDescription>
              Update permissions for this employee account.
            </DialogDescription>
          </DialogHeader>

          {selectedEmployee && (
            <div className="space-y-4">
              <div className="grid gap-3">
                {availablePermissions.map((permission) => (
                  <div key={permission.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50">
                    <Checkbox
                      id={`edit-${permission.id}`}
                      checked={selectedEmployee.permissions.includes(permission.id)}
                      onCheckedChange={() => handlePermissionToggle(permission.id)}
                    />
                    <div className="flex items-center space-x-2 flex-1">
                      <permission.icon className="h-4 w-4 text-primary" />
                      <div>
                        <Label htmlFor={`edit-${permission.id}`} className="font-medium cursor-pointer">
                          {permission.label}
                        </Label>
                        <p className="text-xs text-muted-foreground">{permission.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button onClick={() => setSelectedEmployee(null)}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProfile;