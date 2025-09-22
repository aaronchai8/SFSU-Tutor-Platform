# Credentials Folder

## The purpose of this folder is to store all credentials needed to log into your server and databases. This is important for many reasons. But the two most important reasons is
    1. Grading , servers and databases will be logged into to check code and functionality of application. Not changes will be unless directed and coordinated with the team.
    2. Help. If a class TA or class CTO needs to help a team with an issue, this folder will help facilitate this giving the TA or CTO all needed info AND instructions for logging into your team's server. 


# Below is a list of items required. Missing items will causes points to be deducted from multiple milestone submissions.

1. Server URL or IP: 3.129.5.139
2. SSH username: ubuntu
3. SSH password or key.
    <br> If a ssh key is used please upload the key to the credentials folder.
4. Database URL or IP and port used.
    <br><strong> NOTE THIS DOES NOT MEAN YOUR DATABASE NEEDS A PUBLIC FACING PORT.</strong> But knowing the IP and port number will help with SSH tunneling into the database. The default port is more than sufficient for this class.
IP: 127.0.0.1
Port: 3306 
6. Database username: Team03-dbUser
7. Database password: Soft648$eng
8. Database name (basically the name that contains all your tables): Team03 
9. Instructions on how to use the above information.: To connect to our server, you use the SSH username ubuntu with the SSH key and the server IP 3.129.5.139. Before using the database, you need to open an SSH tunnel (example: ssh -i ~/.ssh/team03_aaron -L 3306:127.0.0.1:3306) ubuntu@3.129.5.139 and leave that terminal running. After that, you can log into MySQL either through Workbench by using Standard TCP/IP over SSH or from the command line with mysql -u 'Team03-dbUser' -p -h 127.0.0.1 -P 3306 Team03. The database login is Team03-dbUser and the password is Soft648$eng. 

# Most important things to Remember
## These values need to kept update to date throughout the semester. <br>
## <strong>Failure to do so will result it points be deducted from milestone submissions.</strong><br>
## You may store the most of the above in this README.md file. DO NOT Store the SSH key or any keys in this README.md file.



