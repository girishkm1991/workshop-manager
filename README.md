# 🔨 Blacksmith Workshop Manager

A simple web application to manage your blacksmith workshop, track work orders, customers, and calculate monthly revenue.

## Features

✅ **Add Work Orders**
- Track customer name and contact information
- Record work description and amount
- Mark work status (Pending, In Progress, Completed)
- Set completion dates

✅ **Work Orders Management**
- View all work orders
- Filter by status
- Update work status
- Delete work orders

✅ **Customer Management**
- View all customers
- See customer work history
- Track total and completed amounts per customer

✅ **Monthly Revenue Reports**
- Calculate total revenue for selected month (only completed works)
- View detailed breakdown of completed work
- Navigate between months
- See average amount per work

## Local Usage

### Simple Method (No Installation Required)
1. Open `index.html` directly in your browser
2. Or use a simple HTTP server:
   ```bash
   npx http-server -p 8000
   # Then visit http://localhost:8000
   ```

### Data Storage
- All data is stored in browser's localStorage
- Data persists between sessions
- To clear all data, open browser DevTools > Application > Local Storage > Delete all

## Deployment to EC2

### Prerequisites
- EC2 instance with Ubuntu/Amazon Linux
- SSH access to your instance
- Git installed on EC2

### Step 1: SSH into Your EC2 Instance
```bash
ssh -i your-key.pem ec2-user@your-ec2-ip
# or for Ubuntu:
ssh -i your-key.pem ubuntu@your-ec2-ip
```

### Step 2: Clone the Repository
```bash
cd /home/ec2-user  # or appropriate directory
git clone https://github.com/girishkm1991/workshop-manager.git
cd workshop-manager
```

### Step 3: Setup with Nginx (Recommended)

**Install Nginx:**
```bash
sudo yum install nginx -y  # Amazon Linux
# or
sudo apt-get install nginx -y  # Ubuntu
```

**Start Nginx:**
```bash
sudo systemctl start nginx
sudo systemctl enable nginx
```

**Configure Nginx:**
```bash
sudo nano /etc/nginx/conf.d/workshop-manager.conf
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # or your EC2 public IP

    root /home/ec2-user/workshop-manager;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

**Test and reload Nginx:**
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Step 4: Setup with Apache (Alternative)

**Install Apache:**
```bash
sudo yum install httpd -y  # Amazon Linux
# or
sudo apt-get install apache2 -y  # Ubuntu
```

**Start Apache:**
```bash
sudo systemctl start httpd
sudo systemctl enable httpd
```

**Configure Apache:**
```bash
sudo nano /etc/httpd/conf.d/workshop-manager.conf  # Amazon Linux
# or
sudo nano /etc/apache2/sites-available/workshop-manager.conf  # Ubuntu
```

Add this configuration:
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /home/ec2-user/workshop-manager

    <Directory /home/ec2-user/workshop-manager>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

**Enable and reload:**
```bash
# For Apache on Ubuntu:
sudo a2ensite workshop-manager
sudo systemctl reload apache2
```

### Step 5: Update Security Group

In AWS Console:
1. Go to Security Groups
2. Select your EC2's security group
3. Add Inbound Rule:
   - Type: HTTP
   - Port: 80
   - Source: 0.0.0.0/0 (or your IP)

### Step 6: Access Your Application

Visit:
- `http://your-ec2-public-ip`
- Or `http://your-domain.com` (if you've set up DNS)

### Automatic Updates from GitHub

Create a script to auto-pull updates:

```bash
#!/bin/bash
cd /home/ec2-user/workshop-manager
git pull origin main
echo "Updated at $(date)" >> /var/log/workshop-updates.log
```

Make it executable:
```bash
chmod +x /home/ec2-user/workshop-manager/update.sh
```

Add to crontab (runs every hour):
```bash
crontab -e
# Add this line:
0 * * * * /home/ec2-user/workshop-manager/update.sh
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Notes

- Data is stored locally in the browser
- For multi-user access, consider migrating to a backend database
- Backup your data regularly (export from localStorage)
- Mobile-responsive design included

## Future Enhancements

- Backend database integration (MongoDB/PostgreSQL)
- Multi-user support with authentication
- PDF invoice generation
- Email notifications
- Payment integration
- Monthly analytics and charts

## Support

For issues or suggestions, please create an issue in the repository.
