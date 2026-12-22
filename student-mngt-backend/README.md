$python = "D:\Student_Mngt\student-mngt-backend\auth-service\.venv\Scripts\python.exe"

$services = @(
    @{ Path = "D:\Student_Mngt\student-mngt-backend\auth-service"; Port = 8000 },
    @{ Path = "D:\Student_Mngt\student-mngt-backend\student-service"; Port = 8001 },
    @{ Path = "D:\Student_Mngt\student-mngt-backend\faculty-service"; Port = 8002 },
    @{ Path = "D:\Student_Mngt\student-mngt-backend\parent-service"; Port = 8003 },
    @{ Path = "D:\Student_Mngt\student-mngt-backend\operations-service"; Port = 8004 },
    @{ Path = "D:\Student_Mngt\student-mngt-backend\api-gateway"; Port = 8080 }
)

foreach ($service in $services) {
    Start-Job -Name "Service-$($service.Port)" -ScriptBlock {
        param($path, $python, $port)

        Set-Location $path

        & $python manage.py runserver "127.0.0.1:$port" --noreload
    } -ArgumentList $service.Path, $python, $service.Port
}

Write-Host "All Django services started!" -ForegroundColor Green

## Student course and admissions workflows

Before starting the services after pulling schema changes, apply migrations to
each affected service database:

```powershell
Set-Location "D:\Student_Mngt\student-mngt-backend\student-service"
& "D:\Student_Mngt\student-mngt-backend\auth-service\.venv\Scripts\python.exe" manage.py migrate

Set-Location "D:\Student_Mngt\student-mngt-backend\operations-service"
& "D:\Student_Mngt\student-mngt-backend\auth-service\.venv\Scripts\python.exe" manage.py migrate
```

Admins maintain departments, programs, courses, teaching assignments,
admissions, and course fee records through the admin dashboard. Student
program applications are reviewed by admissions staff; approving an
application creates the student's active program enrollment and admission
number. Students can then register for active courses and drop an active
registration. Faculty dashboards display their assigned courses, while parent
dashboards display course registrations for active linked students only.
Student, faculty, and parent dashboards refresh their backend data every 30
seconds and also provide a manual refresh action.

Course registrations are available through
`/api/students/course-registrations/`. Students can create registrations and
drop an active registration using
`/api/students/course-registrations/{id}/drop/`. Parent requests are restricted
to active parent-student relationships and are read-only.