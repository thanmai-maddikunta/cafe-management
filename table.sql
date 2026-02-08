create table user(
    id int primary key AUTO_INCREMENT,
    name varchar(255) not null,
    contactNumber varchar(20),
    email varchar(255) not null unique,
    password varchar(255) not null,
    status varchar(20),
    role varchar(20)
);

insert into user(name, contactNumber, email, password, status, role) values
('John Doe', '1234567890', 'john.doe..@yopmail.com', 'password123', 'true', 'admin');