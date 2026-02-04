# MVP-PLANNING

## Project: Team & Task Management Web Application

### **MVP Definition**
The Minimum Viable Product (MVP) focuses on delivering the core functionalities necessary for a team-based task management system. The goal is to have a working application that allows users to manage teams and tasks collaboratively, with no blocking bugs, deployed and running on a server.

**MVP Features:**
1. User registration and login (JWT-based authentication)  
2. Team creation and membership management  
3. Task creation, reading, updating, and deletion (CRUD)  
4. Assignment of tasks to team members  
5. Deployment on a live server  
6. No blocking bugs; application must be functional end-to-end

---

### **User Stories**

#### **1. User Management**
- **As a user**, I want to register an account, so that I can access the application.  
- **As a user**, I want to log in and log out, so that I can securely use my account.  
- **As a user**, I want to view my own profile information, so that I know my account details.

#### **2. Team Management**
- **As a user**, I want to create a team, so that I can collaborate with others.  
- **As a team owner**, I want to add members to my team, so that they can participate in tasks.  
- **As a team owner**, I want to remove members, so that I can manage my team effectively.  
- **As a user**, I want to view all teams I belong to, so that I can see my collaborations.  
- **As a user**, I want to view details of a team, so that I can see its members and tasks.

#### **3. Task Management**
- **As a team member**, I want to create tasks within a team, so that I can organize work.  
- **As a team member**, I want to assign tasks to other team members, so that responsibilities are clear.  
- **As a team member**, I want to update the status of tasks (todo → in-progress → done), so that progress is tracked.  
- **As a team member**, I want to view task details, so that I can understand the task requirements.  
- **As a team member**, I want to delete tasks, so that obsolete tasks are removed.  

#### **4. Task Comments** *(Extra)*
- **As a team member**, I want to add comments to tasks, so that I can communicate about specific tasks.  
- **As a team member**, I want to edit or delete my comments, so that I can correct or remove them.  
- **As a team member**, I want to view all comments on a task, so that I can follow the discussion.

#### **5. Task Metadata** *(Extra)*
- **As a team member**, I want to assign priority to tasks (low, medium, high), so that urgent tasks are identified.  
- **As a team member**, I want to set due dates for tasks, so that deadlines are clear.

---

### **Notes**
- MVP focuses on **core CRUD operations for tasks and basic team management**.  
- Extra features like **task comments, task priority, and due dates** are implemented but considered enhancements beyond MVP.  
- The application is fully deployed on a server using **Docker Compose**, ensuring all APIs and frontend are live.

