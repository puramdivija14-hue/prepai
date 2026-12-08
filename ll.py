"""ll is collection of nodes.nodes - object,container,object is an instances of class.
8 operation - insertand delete - first,last,position,search and traversal"""

class Node:
    def __init__(self,data):
        self.data = data
        self.next = none
class LList:
    def __init__(self):
        self.head = None
    def insertATFirst(self,data):
        n  =Node(data)
        if self.head == None: #empty ll   # insertATFIRST(50) 50 data create a node with 50 creation address none
            self.head = n #add
        else: #not empty ll
            
            n.next = self.head#  here head points to other node and say it as head n
            self.head = n
    def insertAtlast(self,data):
        m = Node(data)
        if self.head == None:
            self.head = n
        else:
             temp = self.head                                  # teemp =head firsting.take temp and move it .temp.next!= none ante last node.
             while temp.next != None: #temp = temp.next by this node moves.
                 temp = temp.next
             temp.next = n            #lastnode address last lo n ante n address vachidi ee line lo
    def insertAtPos(self,data,pos): # data value and at which position needed to be inserted 
        n = Node(data)
        if self.head == None:
            self.head = n # 1        2    3
        else: #consider    prev and cur 
                            #       prev curr
            
            prev = curr = self.head
            for _ in range(pos):
                prev = curr
                curr = curr.next
            prev.next = n
            n.next = curr
    
    def deleteATFirst(self):
     
        if self.head != None: 
            temp = self.head
            self.head = self.head.next
            del temp
    
    def deleteATLast(self):
     
        if self.head != None:
            prev = curr = self.head
            while curr.next != None:
                prev = curr
                curr = curr.next
            prev.next  = None
            del curr
    def deleteAtPos(self,pos):
        if self.head == None:
            pre = curr = self.head
            for _ in range(pos):
                pre = curr
                curr = curr.next
            prev.next = curr.next
            del curr
            