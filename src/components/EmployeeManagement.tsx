import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Users, 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Shield,
  Mail,
  Phone
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useApiContext } from "@/contexts/ApiIntegrationContext";
import CreateEmployeeModal from "./CreateEmployeeModal";

interface Employee {
  _id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  permissions: string[];
  status: string;
  lastLogin?: string;
  createdAt: string;
}

const EmployeeManagement = () => {
  const { toast } = useToast();
  const api = useApiContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // State for employees from admin endpoint
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // Fetch employees from admin endpoint
  const fetchEmployeesFromAdmin = async () => {
    setLoadingEmployees(true);
    try {
      const response = await fetch('http://localhost:3000/api/admin/employees', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || localStorage.getItem('authToken')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Employees from admin endpoint:', data);
        
                 if (data.status === 'success' && data.data.employees) {
           const transformedEmployees = data.data.employees.map((emp: any) => ({
             _id: emp._id,
             userId: emp.userId || emp._id,
             fullName: emp.name || emp.fullName || 'Unknown',
             email: emp.email,
             phone: emp.phone,
             role: emp.role,
             permissions: emp.permissions || [],
             status: emp.status || 'active',
             lastLogin: emp.lastLogin ? new Date(emp.lastLogin).toISOString() : undefined,
             createdAt: emp.createdAt ? new Date(emp.createdAt).toISOString() : new Date().toISOString()
           }));
          setEmployees(transformedEmployees);
          console.log('Transformed employees:', transformedEmployees);
        }
      } else {
        console.log('Admin endpoint failed, falling back to users endpoint');
        // Fallback to filtering from users
        const employeeUsers = (api.users || []).filter(user => user.role === 'employee').map(user => ({
          _id: user._id || user.id,
          userId: user.userId || user._id || user.id,
          fullName: user.fullName || user.FullName || 'Unknown',
          email: user.email,
          phone: user.phone,
          role: user.role,
          permissions: user.permissions || [],
          status: user.status || 'active',
          lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString() : undefined,
          createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString()
        }));
        setEmployees(employeeUsers);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      // Fallback to filtering from users
      const employeeUsers = (api.users || []).filter(user => user.role === 'employee').map(user => ({
        _id: user._id || user.id,
        userId: user.userId || user._id || user.id,
        fullName: user.fullName || user.FullName || 'Unknown',
        email: user.email,
        phone: user.phone,
        role: user.role,
        permissions: user.permissions || [],
        status: user.status || 'active',
        lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString() : undefined,
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString()
      }));
      setEmployees(employeeUsers);
    } finally {
      setLoadingEmployees(false);
    }
  };
  const loading = loadingEmployees;

  // Permission display mapping
  const permissionLabels: { [key: string]: string } = {
    'manage_users': 'User Verification',
    'manage_events': 'Event Management',
    'manage_organizers': 'Organisers',
    'manage_feedback': 'Feedback',
    'view_analytics': 'Analytics',
    'manage_tickets': 'Tickets'
  };

  const fetchEmployees = async () => {
    await fetchEmployeesFromAdmin();
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) {
      return;
    }

    try {
      // Since there's no deleteEmployee function, we'll use a direct API call
      const response = await fetch(`http://localhost:3000/api/admin/employees/${employeeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || localStorage.getItem('authToken')}`
        }
      });
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Employee deleted successfully",
        });
        // Refresh the users list
        await api.fetchUsers();
      } else {
        throw new Error('Failed to delete employee');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast({
        title: "Error",
        description: "Failed to delete employee",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchEmployeesFromAdmin();
  }, []);

  const filteredEmployees = employees.filter(employee =>
    employee.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.phone.includes(searchTerm)
  );

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const variant = status === 'active' ? 'default' : 'destructive';
    return <Badge variant={variant}>{status}</Badge>;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading employees...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Employee Management
              </CardTitle>
              <CardDescription>
                Manage your team members and their permissions
              </CardDescription>
            </div>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="flex items-center space-x-2 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search employees by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Employees Table */}
          {filteredEmployees.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm ? 'No employees match your search criteria.' : 'Start by adding your first employee.'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Employee
                </Button>
              )}
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="w-[70px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee) => (
                    <TableRow key={employee._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600">
                              {employee.fullName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium">{employee.fullName}</div>
                            <div className="text-sm text-gray-500">{employee.role}</div>
                            <div className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {employee.userId}
                        </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {employee.userId}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-gray-400" />
                            {employee.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {employee.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {employee.permissions.slice(0, 2).map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permissionLabels[permission] || permission}
                            </Badge>
                          ))}
                          {employee.permissions.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{employee.permissions.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(employee.status)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {formatDate(employee.createdAt)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Shield className="h-4 w-4 mr-2" />
                              Permissions
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteEmployee(employee._id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Employee Modal */}
      <CreateEmployeeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onEmployeeCreated={fetchEmployees}
      />
    </div>
  );
};

export default EmployeeManagement;
